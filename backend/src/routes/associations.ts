// ============================================
// DonApp Backend — Association Routes
// ============================================

import { Router } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';

const router = Router();

// --- GET /api/associations/dashboard ---
router.get('/dashboard', authenticate, requireRole('association'), async (req: AuthRequest, res) => {
    try {
        const association = await prisma.association.findUnique({
            where: { userId: req.user!.userId },
        });

        if (!association) {
            res.status(404).json({ success: false, error: 'Association introuvable' });
            return;
        }

        // Total stats
        const donations = await prisma.donation.findMany({
            where: { associationId: association.id, status: 'completed' },
            include: { campaign: true },
            orderBy: { createdAt: 'desc' },
        });

        const totalCollected = donations.reduce((sum, d) => sum + d.amount, 0);
        const donationCount = donations.length;
        const averageDonation = donationCount > 0 ? totalCollected / donationCount : 0;

        // Monthly data (last 12 months)
        const monthlyData: { month: string; amount: number; count: number }[] = [];
        const now = new Date();

        for (let i = 11; i >= 0; i--) {
            const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
            const monthDonations = donations.filter((d) => {
                const dt = new Date(d.createdAt);
                return dt >= monthStart && dt < monthEnd;
            });

            const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
            monthlyData.push({
                month: monthNames[monthStart.getMonth()],
                amount: monthDonations.reduce((sum, d) => sum + d.amount, 0),
                count: monthDonations.length,
            });
        }

        res.json({
            success: true,
            data: {
                totalCollected: Math.round(totalCollected * 100) / 100,
                donationCount,
                averageDonation: Math.round(averageDonation * 100) / 100,
                monthlyData,
                recentDonations: donations.slice(0, 10),
            },
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
});

// --- GET /api/associations/export-csv ---
router.get('/export-csv', authenticate, requireRole('association'), async (req: AuthRequest, res) => {
    try {
        const association = await prisma.association.findUnique({
            where: { userId: req.user!.userId },
        });

        if (!association) {
            res.status(404).json({ success: false, error: 'Association introuvable' });
            return;
        }

        const donations = await prisma.donation.findMany({
            where: { associationId: association.id, status: 'completed' },
            include: { campaign: true, receipt: true },
            orderBy: { createdAt: 'desc' },
        });

        // Generate CSV
        const headers = ['Date', 'Donateur', 'Email', 'Montant', 'Campagne', 'Reçu fiscal', 'Statut'];
        const rows = donations.map((d) => [
            new Date(d.createdAt).toLocaleDateString('fr-FR'),
            d.donorName || 'Anonyme',
            d.donorEmail || '',
            d.amount.toFixed(2),
            d.campaign?.title || '',
            d.receipt?.receiptNumber || '',
            d.status,
        ]);

        const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=donations-export.csv');
        res.send(csv);
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur lors de l\'export' });
    }
});

export default router;
