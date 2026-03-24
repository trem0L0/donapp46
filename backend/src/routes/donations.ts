// ============================================
// DonApp Backend — Donation Routes
// ============================================

import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticate, AuthRequest, optionalAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validation';
import { createDonationPaymentIntent } from '../services/stripe';

const router = Router();

// --- Validation ---
const createDonationSchema = z.object({
    campaignId: z.string().uuid('ID de campagne invalide'),
    amount: z.number().min(1, 'Montant minimum: 1€').max(10000, 'Montant maximum: 10 000€'),
    donorName: z.string().optional(),
    donorEmail: z.string().email().optional(),
    donorAddress: z.string().optional(),
});

// --- POST /api/donations ---
router.post('/', optionalAuth, validateBody(createDonationSchema), async (req: AuthRequest, res) => {
    try {
        const { campaignId, amount, donorName, donorEmail, donorAddress } = req.body;

        // Get campaign and association
        const campaign = await prisma.campaign.findUnique({
            where: { id: campaignId },
            include: { association: true },
        });

        if (!campaign) {
            res.status(404).json({ success: false, error: 'Campagne introuvable' });
            return;
        }

        if (!campaign.active) {
            res.status(400).json({ success: false, error: 'Cette campagne n\'est plus active' });
            return;
        }

        // Determine donor info
        const finalDonorName = donorName || (req.user ?
            (await prisma.user.findUnique({ where: { id: req.user.userId } }))?.firstName + ' ' +
            (await prisma.user.findUnique({ where: { id: req.user.userId } }))?.lastName :
            'Donateur anonyme');

        // Create PaymentIntent
        const paymentIntent = await createDonationPaymentIntent(
            amount,
            'eur',
            {
                campaignId,
                donorName: finalDonorName,
                donorEmail: donorEmail || req.user?.email || '',
            }
        );

        // Create donation
        const donation = await prisma.donation.create({
            data: {
                donorId: req.user?.userId || null,
                campaignId,
                associationId: campaign.associationId,
                amount,
                currency: 'EUR',
                status: 'pending', // Pending payment
                stripePaymentId: paymentIntent.id,
                paymentMethod: 'card',
                donorName: finalDonorName,
                donorEmail: donorEmail || req.user?.email,
                donorAddress,
            },
            include: {
                campaign: true,
                association: true,
            },
        });

        // Update campaign totals (only after successful payment - moved to webhook usually)
        // For now, we increment here optimistically or based on pending? 
        // Better to NOT increment until paid to avoid inflation.
        // We will increment in the webhook or on successful client confirmation if webhook fails (unreliable).
        // Let's increment ONLY when status is completed.

        res.status(201).json({
            success: true,
            data: donation,
            clientSecret: paymentIntent.client_secret,
        });
    } catch (error) {
        console.error('Create donation error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors de la création du don' });
    }
});

// --- GET /api/donations ---
router.get('/', authenticate, async (req: AuthRequest, res) => {
    try {
        const donations = await prisma.donation.findMany({
            where: { donorId: req.user!.userId },
            include: {
                campaign: true,
                association: true,
                receipt: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: donations });
    } catch (error) {
        console.error('Get donations error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors de la récupération des dons' });
    }
});

// --- GET /api/donations/annual-summary ---
router.get('/annual-summary', authenticate, async (req: AuthRequest, res) => {
    try {
        const year = parseInt(req.query.year as string) || new Date().getFullYear();
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year + 1, 0, 1);

        const donations = await prisma.donation.findMany({
            where: {
                donorId: req.user!.userId,
                status: 'completed',
                createdAt: {
                    gte: startDate,
                    lt: endDate,
                },
            },
        });

        const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
        const donationCount = donations.length;
        const estimatedDeduction = Math.round(totalDonated * 0.66 * 100) / 100;

        res.json({
            success: true,
            data: {
                year,
                totalDonated,
                estimatedDeduction,
                donationCount,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
});

// --- POST /api/donations/:id/confirm ---
// For proof of concept / mock payment only
router.post('/:id/confirm', async (req, res) => {
    try {
        const { id } = req.params;
        const donation = await prisma.donation.findUnique({ where: { id } });

        if (!donation) {
            res.status(404).json({ success: false, error: 'Donation introuvable' });
            return;
        }

        if (donation.status === 'completed') {
            res.json({ success: true, data: donation });
            return;
        }

        // Update donation
        const updatedDonation = await prisma.donation.update({
            where: { id },
            data: { status: 'completed' }
        });

        // Update campaign totals
        await prisma.campaign.update({
            where: { id: donation.campaignId },
            data: {
                totalCollected: { increment: donation.amount },
                donationCount: { increment: 1 }
            }
        });

        res.json({ success: true, data: updatedDonation });
    } catch (error) {
        console.error('Confirm error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors de la confirmation' });
    }
});

export default router;
