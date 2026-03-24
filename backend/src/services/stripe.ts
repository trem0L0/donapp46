// ============================================
// DonApp Backend — Stripe Service
// ============================================

import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('STRIPE_SECRET_KEY must be defined in production environment');
    }
    console.warn('⚠️ STRIPE_SECRET_KEY is missing in .env, using mock');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
    apiVersion: '2023-10-16', // Use latest stable version
    typescript: true,
});

/**
 * Create a PaymentIntent for a donation
 */
export const createDonationPaymentIntent = async (
    amount: number, // Amount in euros (will be converted to cents)
    currency: string = 'eur',
    metadata: Record<string, string>
) => {
    if (process.env.STRIPE_SECRET_KEY === 'sk_test_placeholder') {
        console.warn('⚠️ Mocking Stripe PaymentIntent due to placeholder key');
        const timestamp = Date.now();
        return {
            id: `pi_mock${timestamp}`,
            client_secret: `pi_mock${timestamp}_secret_mock${timestamp}`,
            amount: Math.round(amount * 100),
            currency,
            status: 'requires_payment_method',
        } as any;
    }

    // Convert to cents
    const amountInCents = Math.round(amount * 100);

    return stripe.paymentIntents.create({
        amount: amountInCents,
        currency,
        metadata,
        automatic_payment_methods: {
            enabled: true,
        },
    });
};
