// ============================================
// DonApp — App Constants
// ============================================

import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Dynamically determine API URL based on environment
const getApiUrl = () => {
    // 1. Production
    if (!__DEV__) return 'https://api.donapp.fr/api';

    // 2. Web development
    if (Platform.OS === 'web') return 'http://localhost:3001/api';

    // 3. Environment variable override
    if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

    // 4. Mobile development (Expo Go) - dynamically get the computer's IP
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
        const ip = hostUri.split(':')[0];
        return `http://${ip}:3001/api`;
    }

    // 5. Fallback
    return 'http://172.20.10.2:3001/api';
};

export const API_BASE_URL = getApiUrl();

// Stripe (test mode keys — replace with real keys in production)
export const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_TYooMQauvdEDq54NiTphI7jx';

// QR Code
export const QR_CODE_VERSION = 1;
export const QR_CODE_PREFIX = 'donapp://';

// Fiscal deduction rate in France (article 200 CGI)
export const FISCAL_DEDUCTION_RATE = 0.66; // 66%
export const FISCAL_DEDUCTION_MAX = 20; // 20% of taxable income

// Default suggested donation amounts (in euros) - optimized for conversion
export const DEFAULT_AMOUNTS = [5, 10, 25, 50, 100];

// Currency
export const CURRENCY = 'EUR';
export const CURRENCY_SYMBOL = '€';

// Pagination
export const DEFAULT_PAGE_SIZE = 20;

// Validation
export const MIN_DONATION_AMOUNT = 1; // 1€ minimum
export const MAX_DONATION_AMOUNT = 10000; // 10 000€ maximum

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SIREN_REGEX = /^\d{9}$/;
export const RNA_REGEX = /^W\d{9}$/;
export const IBAN_REGEX = /^FR\d{2}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{3}$/;

// Receipt numbering
export const RECEIPT_PREFIX = 'RF';

// Impact messages for donations
export const IMPACT_MESSAGES: Record<number, string> = {
  5: '🍽️ 5€ = 10 repas offerts',
  10: '📚 10€ = 1 kit scolaire complet',
  25: '🏠 25€ = 1 nuit d\'hébergement d\'urgence',
  50: '👨‍⚕️ 50€ = 1 consultation médicale gratuite',
  100: '💧 100€ = accès à l\'eau potable pour 1 famille pendant 1 an',
};

// Quick donate preset amounts (for one-tap donation)
export const QUICK_DONATE_AMOUNTS = [10, 25, 50];
