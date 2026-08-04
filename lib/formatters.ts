// ============================================
// DonApp — Formatting Utilities
// ============================================

import { CURRENCY_SYMBOL, FISCAL_DEDUCTION_RATE, IMPACT_MESSAGES } from './constants';

/**
 * Format amount in euros
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

/**
 * Format amount with symbol (compact)
 */
export function formatAmount(amount: number): string {
    if (Number.isInteger(amount)) {
        return `${amount}${CURRENCY_SYMBOL}`;
    }
    return `${amount.toFixed(2)}${CURRENCY_SYMBOL}`;
}

/**
 * Calculate estimated fiscal deduction (66% in France)
 */
export function calculateDeduction(amount: number): number {
    return Math.round(amount * FISCAL_DEDUCTION_RATE * 100) / 100;
}

/**
 * Format fiscal deduction message
 */
export function formatDeductionMessage(amount: number): string {
    const deduction = calculateDeduction(amount);
    return `Soit ${formatCurrency(deduction)} de réduction d'impôt (${Math.round(FISCAL_DEDUCTION_RATE * 100)}%)`;
}

/**
 * Format date in French locale
 */
export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

/**
 * Format short date  
 */
export function formatShortDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(date);
}

/**
 * Format relative time (e.g., "il y a 2 heures")
 */
export function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return "À l'instant";
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;
    return formatShortDate(dateString);
}

/**
 * Format amount in words (for fiscal receipts)
 */
export function amountInWords(amount: number): string {
    const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
    const teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
    const tens = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

    const euros = Math.floor(amount);
    const cents = Math.round((amount - euros) * 100);

    function convertBelow100(n: number): string {
        if (n === 0) return '';
        if (n < 10) return units[n];
        if (n < 20) return teens[n - 10];

        const ten = Math.floor(n / 10);
        const unit = n % 10;

        if (ten === 7 || ten === 9) {
            const base = ten === 7 ? 'soixante' : 'quatre-vingt';
            const remainder = (ten === 7 ? 10 : 10) + unit;
            if (remainder < 20) return `${base}-${teens[remainder - 10]}`;
        }

        if (unit === 0) {
            return ten === 8 ? 'quatre-vingts' : tens[ten];
        }
        if (unit === 1 && ten !== 8) {
            return `${tens[ten]} et un`;
        }
        return `${tens[ten]}-${units[unit]}`;
    }

    function convertBelow1000(n: number): string {
        if (n < 100) return convertBelow100(n);
        const hundred = Math.floor(n / 100);
        const remainder = n % 100;
        const prefix = hundred === 1 ? 'cent' : `${units[hundred]} cent`;
        if (remainder === 0) return hundred > 1 ? `${units[hundred]} cents` : 'cent';
        return `${prefix} ${convertBelow100(remainder)}`;
    }

    let result = '';
    if (euros === 0) {
        result = 'zéro';
    } else if (euros === 1) {
        result = 'un';
    } else if (euros < 1000) {
        result = convertBelow100(euros);
    } else if (euros < 10000) {
        const thousands = Math.floor(euros / 1000);
        const remainder = euros % 1000;
        const prefix = thousands === 1 ? 'mille' : `${convertBelow100(thousands)} mille`;
        result = remainder === 0 ? prefix : `${prefix} ${convertBelow1000(remainder)}`;
    } else {
        result = euros.toString();
    }

    result += euros <= 1 ? ' euro' : ' euros';

    if (cents > 0) {
        result += ` et ${convertBelow100(cents)} centime${cents > 1 ? 's' : ''}`;
    }

    return result;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + '...';
}

/**
 * Get impact message for a donation amount
 */
export function getImpactMessage(amount: number): string | null {
  const exactMatch = IMPACT_MESSAGES[amount];
  if (exactMatch) return exactMatch;
  
  // Find closest lower amount
  const amounts = Object.keys(IMPACT_MESSAGES).map(Number).sort((a, b) => b - a);
  for (const threshold of amounts) {
    if (amount >= threshold) {
      return IMPACT_MESSAGES[threshold];
    }
  }
  return null;
}
