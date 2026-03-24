// ============================================
// DonApp — Donation Store (Zustand)
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import api from '../lib/api';
import { FISCAL_DEDUCTION_RATE } from '../lib/constants';
import { AnnualSummary, Campaign, CreateDonationInput, Donation } from '../types';

interface DonationState {
    // State
    donations: Donation[];
    currentCampaign: Campaign | null;
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchDonations: () => Promise<void>;
    createDonation: (input: CreateDonationInput) => Promise<{ donation: Donation; clientSecret?: string } | null>;
    fetchCampaign: (campaignId: string) => Promise<Campaign | null>;
    confirmDonation: (donationId: string) => Promise<boolean>;
    getAnnualSummary: (year?: number) => AnnualSummary;
    clearError: () => void;
    setCurrentCampaign: (campaign: Campaign | null) => void;
}

export const useDonationStore = create<DonationState>()(
    persist(
        (set, get) => ({
            // Initial state
            donations: [],
            currentCampaign: null,
            isLoading: false,
            error: null,

            fetchDonations: async () => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.get<Donation[]>('/donations');
                    if (response.success && response.data) {
                        set({ donations: response.data, isLoading: false });
                    } else {
                        set({ isLoading: false, error: response.error });
                    }
                } catch {
                    set({ isLoading: false, error: 'Impossible de charger les dons' });
                }
            },

            createDonation: async (input: CreateDonationInput) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<Donation>('/donations', input);
                    if (response.success && response.data) {
                        const donation = response.data;
                        set((state) => ({
                            donations: [donation, ...state.donations],
                            isLoading: false,
                        }));
                        return { donation, clientSecret: response.clientSecret };
                    }
                    set({ isLoading: false, error: response.error });
                    return null;
                } catch {
                    set({ isLoading: false, error: 'Erreur lors du don' });
                    return null;
                }
            },

            fetchCampaign: async (campaignId: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.get<Campaign>(`/campaigns/${campaignId}/public`);
                    if (response.success && response.data) {
                        set({ currentCampaign: response.data, isLoading: false });
                        return response.data;
                    }
                    set({ isLoading: false, error: response.error });
                    return null;
                } catch {
                    set({ isLoading: false, error: 'Campagne introuvable' });
                    return null;
                }
            },

            confirmDonation: async (donationId: string) => {
                try {
                    const response = await api.post(`/donations/${donationId}/confirm`);
                    if (response.success) {
                        // Update local status
                        set((state) => ({
                            donations: state.donations.map((d) =>
                                d.id === donationId ? { ...d, status: 'completed' } : d
                            )
                        }));
                        return true;
                    }
                    return false;
                } catch {
                    return false;
                }
            },

            getAnnualSummary: (year?: number) => {
                const currentYear = year || new Date().getFullYear();
                const { donations } = get();

                const yearDonations = donations.filter((d) => {
                    const donationYear = new Date(d.createdAt).getFullYear();
                    return donationYear === currentYear && d.status === 'completed';
                });

                const totalDonated = yearDonations.reduce((sum, d) => sum + d.amount, 0);

                return {
                    year: currentYear,
                    totalDonated,
                    estimatedDeduction: Math.round(totalDonated * FISCAL_DEDUCTION_RATE * 100) / 100,
                    donationCount: yearDonations.length,
                };
            },

            clearError: () => set({ error: null }),
            setCurrentCampaign: (campaign) => set({ currentCampaign: campaign }),
        }),
        {
            name: 'donapp-donations',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                donations: state.donations,
            }),
        }
    )
);
