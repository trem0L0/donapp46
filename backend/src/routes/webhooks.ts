import express, { Router } from 'express';
import { prisma } from '../index';
import { generateReceipt } from '../services/receipt';
import { stripe } from '../services/stripe';

const router = Router();

// Handle Stripe webhooks
// Note: This route expects raw body, handled by express.raw() in the route definition
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
        // Validation bypass for testing with mock keys
        if (webhookSecret === 'whsec_placeholder' && process.env.NODE_ENV !== 'production') {
            console.warn('⚠️ Mocking Webhook Signature Verification');
            const body = req.body.toString();
            event = JSON.parse(body);
        } else {
            if (!sig || !webhookSecret) {
                res.status(400).send('Webhook Error: Missing signature or secret');
                return;
            }
            event = stripe.webhooks.constructEvent(req.body, sig as string, webhookSecret);
        }
    } catch (err: any) {
        console.error(`Webhook Error: ${err.message}`);
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            console.log(`💰 PaymentIntent was successful: ${paymentIntent.id}`);
            await handlePaymentSuccess(paymentIntent);
            break;

        // Add other event types here
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

async function handlePaymentSuccess(paymentIntent: any) {
    try {
        // Find donation by Stripe Payment ID
        // Note: For mock payments, we look up by metadata or we might need to store the mock ID
        // In our mock inside stripe.ts, we returned `id: pi_mock_...`
        // We stored this in DB as stripePaymentId.

        const stripePaymentId = paymentIntent.id;

        const donation = await prisma.donation.findFirst({
            where: { stripePaymentId },
            include: { campaign: true }
        });

        if (!donation) {
            console.error(`Donation not found for PaymentIntent: ${stripePaymentId}`);
            return;
        }

        if (donation.status === 'completed') {
            console.log('Donation already completed');
            return;
        }

        // 1. Update Donation Status
        await prisma.donation.update({
            where: { id: donation.id },
            data: { status: 'completed' }
        });

        // 2. Update Campaign Total
        await prisma.campaign.update({
            where: { id: donation.campaignId },
            data: {
                totalCollected: { increment: donation.amount },
                donationCount: { increment: 1 }
            }
        });

        // 3. Generate Receipt
        try {
            await generateReceipt(donation.id);
            console.log(`📄 Receipt generated for donation ${donation.id}`);
        } catch (error) {
            console.error('Error generating receipt:', error);
        }

    } catch (error) {
        console.error('Error handling payment success:', error);
    }
}

export default router;
