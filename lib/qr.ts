// ============================================
// DonApp — QR Code Encode/Decode Utilities
// ============================================

import { QRCodeData } from '../types';
import { QR_CODE_PREFIX, QR_CODE_VERSION } from './constants';

/**
 * Encode campaign data into a QR code string
 */
export function encodeQRData(data: Omit<QRCodeData, 'version'>): string {
    const payload: QRCodeData = {
        ...data,
        version: QR_CODE_VERSION,
    };
    return QR_CODE_PREFIX + JSON.stringify(payload);
}

/**
 * Decode a QR code string into campaign data
 * Returns null if the QR code is invalid
 */
export function decodeQRData(rawData: string): QRCodeData | null {
    try {
        let jsonStr = rawData;

        // Strip prefix if present
        if (rawData.startsWith(QR_CODE_PREFIX)) {
            jsonStr = rawData.slice(QR_CODE_PREFIX.length);
        }

        const parsed = JSON.parse(jsonStr);

        if (!validateQRData(parsed)) {
            return null;
        }

        return parsed as QRCodeData;
    } catch {
        return null;
    }
}

/**
 * Validate QR code data structure
 */
export function validateQRData(data: unknown): data is QRCodeData {
    if (!data || typeof data !== 'object') return false;

    const obj = data as Record<string, unknown>;

    // Required fields
    if (typeof obj.associationId !== 'string' || obj.associationId.length === 0) return false;
    if (typeof obj.campaignId !== 'string' || obj.campaignId.length === 0) return false;

    // Optional amounts array
    if (obj.amounts !== undefined) {
        if (!Array.isArray(obj.amounts)) return false;
        if (!obj.amounts.every((a: unknown) => typeof a === 'number' && a > 0)) return false;
    }

    // Optional message
    if (obj.message !== undefined && typeof obj.message !== 'string') return false;

    // Version
    if (obj.version !== undefined && typeof obj.version !== 'number') return false;

    return true;
}

/**
 * Generate a shareable URL from QR data
 * (for web fallback / deep linking)
 */
export function generateShareableLink(data: QRCodeData): string {
    const params = new URLSearchParams({
        a: data.associationId,
        c: data.campaignId,
    });
    if (data.amounts) params.set('amounts', data.amounts.join(','));
    if (data.message) params.set('msg', data.message);
    return `https://donapp.fr/donate?${params.toString()}`;
}
