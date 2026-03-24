// ============================================
// DonApp — Auth Store (Zustand)
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import api, { setAuthToken } from '../lib/api';
import { AuthResponse, LoginInput, RegisterAssociationInput, RegisterDonorInput, User, UserRole } from '../types';

interface AuthState {
    // State
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (input: LoginInput) => Promise<boolean>;
    registerDonor: (input: RegisterDonorInput) => Promise<boolean>;
    registerAssociation: (input: RegisterAssociationInput) => Promise<boolean>;
    logout: () => void;
    refreshAuth: () => Promise<boolean>;
    clearError: () => void;
    setUser: (user: User) => void;
    hydrate: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            // Initial state
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            login: async (input: LoginInput) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<AuthResponse>('/auth/login', input);

                    if (response.success && response.data) {
                        const { user, token, refreshToken } = response.data;
                        setAuthToken(token);
                        set({
                            user,
                            token,
                            refreshToken,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        return true;
                    }

                    set({ isLoading: false, error: response.error || 'Échec de connexion' });
                    return false;
                } catch (error) {
                    set({ isLoading: false, error: 'Erreur réseau' });
                    return false;
                }
            },

            registerDonor: async (input: RegisterDonorInput) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<AuthResponse>('/auth/register', {
                        ...input,
                        role: 'donor' as UserRole,
                    });

                    if (response.success && response.data) {
                        const { user, token, refreshToken } = response.data;
                        setAuthToken(token);
                        set({
                            user,
                            token,
                            refreshToken,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        return true;
                    }

                    set({ isLoading: false, error: response.error || "Échec de l'inscription" });
                    return false;
                } catch (error) {
                    set({ isLoading: false, error: 'Erreur réseau' });
                    return false;
                }
            },

            registerAssociation: async (input: RegisterAssociationInput) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<AuthResponse>('/auth/register', {
                        ...input,
                        role: 'association' as UserRole,
                    });

                    if (response.success && response.data) {
                        const { user, token, refreshToken } = response.data;
                        setAuthToken(token);
                        set({
                            user,
                            token,
                            refreshToken,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        return true;
                    }

                    set({ isLoading: false, error: response.error || "Échec de l'inscription" });
                    return false;
                } catch (error) {
                    set({ isLoading: false, error: 'Erreur réseau' });
                    return false;
                }
            },

            logout: () => {
                setAuthToken(null);
                set({
                    user: null,
                    token: null,
                    refreshToken: null,
                    isAuthenticated: false,
                    error: null,
                });
            },

            refreshAuth: async () => {
                const { refreshToken } = get();
                if (!refreshToken) return false;

                try {
                    const response = await api.post<AuthResponse>('/auth/refresh', {
                        refreshToken,
                    });

                    if (response.success && response.data) {
                        const { token, refreshToken: newRefreshToken } = response.data;
                        setAuthToken(token);
                        set({ token, refreshToken: newRefreshToken });
                        return true;
                    }

                    // Refresh failed — log out
                    get().logout();
                    return false;
                } catch {
                    get().logout();
                    return false;
                }
            },

            clearError: () => set({ error: null }),

            setUser: (user: User) => set({ user }),

            hydrate: () => {
                const { token } = get();
                if (token) {
                    setAuthToken(token);
                }
            },
        }),
        {
            name: 'donapp-auth',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                refreshToken: state.refreshToken,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);
