// ============================================
// DonApp Backend — Receipt Routes
// ============================================

import { Router } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';
import { generateReceipt } from '../services/receipt';

const router = Router();

// --- GET /api/receipts/:id/download ---
router.get('/:id/download', async (req, res) => {
    try {
        const receipt = await prisma.fiscalReceipt.findUnique({
            where: { id: req.params.id },
            include: { donation: true },
        });

        if (!receipt) {
            res.status(404).json({ success: false, error: 'Reçu introuvable' });
            return;
        }

        // Re-generate the PDF
        const pdfBuffer = await generateReceipt(receipt.donationId);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=recu-fiscal-${receipt.receiptNumber}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error('Receipt download error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors du téléchargement' });
    }
});

// --- POST /api/receipts/:donationId/generate ---
router.post('/:donationId/generate', authenticate, async (req: AuthRequest, res) => {
    try {
        const donation = await prisma.donation.findUnique({
            where: { id: req.params.donationId },
        });

        if (!donation) {
            res.status(404).json({ success: false, error: 'Don introuvable' });
            return;
        }

        // Check ownership
        if (donation.donorId && donation.donorId !== req.user!.userId) {
            res.status(403).json({ success: false, error: 'Accès non autorisé' });
            return;
        }

        // Check if receipt already exists
        const existingReceipt = await prisma.fiscalReceipt.findUnique({
            where: { donationId: donation.id },
        });

        if (existingReceipt) {
            res.json({ success: true, data: existingReceipt });
            return;
        }

        // Generate receipt
        await generateReceipt(donation.id);

        const receipt = await prisma.fiscalReceipt.findUnique({
            where: { donationId: donation.id },
        });

        res.status(201).json({ success: true, data: receipt });
    } catch (error) {
        console.error('Receipt generation error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors de la génération du reçu' });
    }
});

// --- POST /api/receipts/:id/email ---
router.post('/:id/email', authenticate, async (req: AuthRequest, res) => {
    try {
        // TODO: Integrate email service (SendGrid, SES, etc.)
        res.json({
            success: true,
            message: 'Reçu fiscal envoyé par email (simulation)',
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur lors de l\'envoi' });
    }
});

export default router;
