// ============================================
// DonApp — API Client
// ============================================

import { ApiResponse } from '../types';
import { API_BASE_URL } from './constants';

let authToken: string | null = null;

/**
 * Set the auth token for API requests
 */
export function setAuthToken(token: string | null): void {
    authToken = token;
}

/**
 * Get the current auth token
 */
export function getAuthToken(): string | null {
    return authToken;
}

/**
 * Base fetch wrapper with auth, error handling, and typing
 */
async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.error || data.message || `Erreur ${response.status}`,
            };
        }

        return {
            success: true,
            data: data.data ?? data,
            clientSecret: data.clientSecret,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Erreur réseau';
        return {
            success: false,
            error: message,
        };
    }
}

// --- HTTP method helpers ---

export const api = {
    get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),

    post: <T>(endpoint: string, body?: unknown) =>
        request<T>(endpoint, {
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        }),

    put: <T>(endpoint: string, body?: unknown) =>
        request<T>(endpoint, {
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        }),

    patch: <T>(endpoint: string, body?: unknown) =>
        request<T>(endpoint, {
            method: 'PATCH',
            body: body ? JSON.stringify(body) : undefined,
        }),

    delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

export default api;
