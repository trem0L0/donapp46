// ============================================
// DonApp Backend — Campaign Routes
// ============================================

import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validation';

const router = Router();

// --- Validation ---
const createCampaignSchema = z.object({
    title: z.string().min(1, 'Titre requis').max(100),
    description: z.string().min(1, 'Description requise').max(1000),
    imageUrl: z.string().url().optional(),
    suggestedAmounts: z.array(z.number().positive()).optional().default([5, 10, 20, 50]),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
});

const updateCampaignSchema = createCampaignSchema.partial().extend({
    active: z.boolean().optional(),
});

// --- GET /api/campaigns --- (association's own campaigns)
router.get('/', authenticate, requireRole('association'), async (req: AuthRequest, res) => {
    try {
        const association = await prisma.association.findUnique({
            where: { userId: req.user!.userId },
        });

        if (!association) {
            res.status(404).json({ success: false, error: 'Association introuvable' });
            return;
        }

        const campaigns = await prisma.campaign.findMany({
            where: { associationId: association.id },
            orderBy: { createdAt: 'desc' },
        });

        // Parse suggestedAmounts from JSON string
        const parsedCampaigns = campaigns.map((c) => ({
            ...c,
            suggestedAmounts: JSON.parse(c.suggestedAmounts),
        }));

        res.json({ success: true, data: parsedCampaigns });
    } catch (error) {
        console.error('Get campaigns error:', error);
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
});

// --- GET /api/campaigns/:id/public --- (public campaign info for donation)
router.get('/:id/public', async (req, res) => {
    try {
        const campaign = await prisma.campaign.findUnique({
            where: { id: req.params.id },
            include: { association: true },
        });

        if (!campaign) {
            res.status(404).json({ success: false, error: 'Campagne introuvable' });
            return;
        }

        res.json({
            success: true,
            data: {
                ...campaign,
                suggestedAmounts: JSON.parse(campaign.suggestedAmounts),
                // Strip sensitive association data
                association: {
                    id: campaign.association.id,
                    name: campaign.association.name,
                    description: campaign.association.description,
                    logoUrl: campaign.association.logoUrl,
                },
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
});

// --- POST /api/campaigns ---
router.post('/', authenticate, requireRole('association'), validateBody(createCampaignSchema), async (req: AuthRequest, res) => {
    try {
        const association = await prisma.association.findUnique({
            where: { userId: req.user!.userId },
        });

        if (!association) {
            res.status(404).json({ success: false, error: 'Association introuvable' });
            return;
        }

        const { title, description, imageUrl, suggestedAmounts, startDate, endDate } = req.body;

        const campaign = await prisma.campaign.create({
            data: {
                associationId: association.id,
                title,
                description,
                imageUrl,
                suggestedAmounts: JSON.stringify(suggestedAmounts),
                startDate: startDate ? new Date(startDate) : new Date(),
                endDate: endDate ? new Date(endDate) : null,
            },
        });

        res.status(201).json({
            success: true,
            data: {
                ...campaign,
                suggestedAmounts,
            },
        });
    } catch (error) {
        console.error('Create campaign error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors de la création' });
    }
});

// --- PUT /api/campaigns/:id ---
router.put('/:id', authenticate, requireRole('association'), async (req: AuthRequest, res) => {
    try {
        const association = await prisma.association.findUnique({
            where: { userId: req.user!.userId },
        });

        if (!association) {
            res.status(404).json({ success: false, error: 'Association introuvable' });
            return;
        }

        // Verify ownership
        const existing = await prisma.campaign.findFirst({
            where: { id: req.params.id, associationId: association.id },
        });

        if (!existing) {
            res.status(404).json({ success: false, error: 'Campagne introuvable' });
            return;
        }

        const { title, description, imageUrl, suggestedAmounts, startDate, endDate, active } = req.body;

        const campaign = await prisma.campaign.update({
            where: { id: req.params.id },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(imageUrl !== undefined && { imageUrl }),
                ...(suggestedAmounts && { suggestedAmounts: JSON.stringify(suggestedAmounts) }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
                ...(active !== undefined && { active }),
            },
        });

        res.json({
            success: true,
            data: {
                ...campaign,
                suggestedAmounts: JSON.parse(campaign.suggestedAmounts),
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur lors de la mise à jour' });
    }
});

// --- DELETE /api/campaigns/:id ---
router.delete('/:id', authenticate, requireRole('association'), async (req: AuthRequest, res) => {
    try {
        const association = await prisma.association.findUnique({
            where: { userId: req.user!.userId },
        });

        if (!association) {
            res.status(404).json({ success: false, error: 'Association introuvable' });
            return;
        }

        const existing = await prisma.campaign.findFirst({
            where: { id: req.params.id, associationId: association.id },
        });

        if (!existing) {
            res.status(404).json({ success: false, error: 'Campagne introuvable' });
            return;
        }

        await prisma.campaign.delete({ where: { id: req.params.id } });

        res.json({ success: true, message: 'Campagne supprimée' });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur lors de la suppression' });
    }
});

export default router;
