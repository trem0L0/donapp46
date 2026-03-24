import React from 'react';

export const StripeProvider = ({ children }: { children: React.ReactNode }) => {
    return <>{ children } </>;
};

export const useStripe = () => {
    return {
        initPaymentSheet: async () => ({ error: null }),
        presentPaymentSheet: async () => {
            // Mock successful payment on web for demo purposes
            // Real web implementation would use @stripe/react-stripe-js Elements
            console.log('Stripe PaymentSheet simulated on Web');
            return { error: null };
        },
        confirmPayment: async () => ({ error: null }),
        handleURLCallback: async () => ({ error: null }),
    };
};
