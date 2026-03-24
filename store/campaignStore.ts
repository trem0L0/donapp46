// ============================================
// DonApp — Campaign Store (Zustand)
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import api from '../lib/api';
import {
    Campaign,
    CreateCampaignInput,
    DashboardStats,
    Donation,
} from '../types';

interface CampaignState {
    // State
    campaigns: Campaign[];
    dashboardStats: DashboardStats | null;
    recentDonations: Donation[];
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchCampaigns: () => Promise<void>;
    createCampaign: (input: CreateCampaignInput) => Promise<Campaign | null>;
    updateCampaign: (id: string, input: Partial<CreateCampaignInput>) => Promise<boolean>;
    toggleCampaignActive: (id: string) => Promise<boolean>;
    deleteCampaign: (id: string) => Promise<boolean>;
    fetchDashboard: () => Promise<void>;
    exportCSV: () => Promise<string | null>;
    clearError: () => void;
}

export const useCampaignStore = create<CampaignState>()(
    persist(
        (set, get) => ({
            campaigns: [],
            dashboardStats: null,
            recentDonations: [],
            isLoading: false,
            error: null,

            fetchCampaigns: async () => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.get<Campaign[]>('/campaigns');
                    if (response.success && response.data) {
                        set({ campaigns: response.data, isLoading: false });
                    } else {
                        set({ isLoading: false, error: response.error });
                    }
                } catch {
                    set({ isLoading: false, error: 'Impossible de charger les campagnes' });
                }
            },

            createCampaign: async (input: CreateCampaignInput) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post<Campaign>('/campaigns', input);
                    if (response.success && response.data) {
                        set((state) => ({
                            campaigns: [response.data!, ...state.campaigns],
                            isLoading: false,
                        }));
                        return response.data;
                    }
                    set({ isLoading: false, error: response.error });
                    return null;
                } catch {
                    set({ isLoading: false, error: 'Erreur lors de la création' });
                    return null;
                }
            },

            updateCampaign: async (id, input) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.put<Campaign>(`/campaigns/${id}`, input);
                    if (response.success && response.data) {
                        set((state) => ({
                            campaigns: state.campaigns.map((c) =>
                                c.id === id ? { ...c, ...response.data } : c
                            ),
                            isLoading: false,
                        }));
                        return true;
                    }
                    set({ isLoading: false, error: response.error });
                    return false;
                } catch {
                    set({ isLoading: false, error: 'Erreur lors de la mise à jour' });
                    return false;
                }
            },

            toggleCampaignActive: async (id) => {
                const campaign = get().campaigns.find((c) => c.id === id);
                if (!campaign) return false;

                return get().updateCampaign(id, { ...campaign, title: campaign.title });
            },

            deleteCampaign: async (id) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.delete(`/campaigns/${id}`);
                    if (response.success) {
                        set((state) => ({
                            campaigns: state.campaigns.filter((c) => c.id !== id),
                            isLoading: false,
                        }));
                        return true;
                    }
                    set({ isLoading: false, error: response.error });
                    return false;
                } catch {
                    set({ isLoading: false, error: 'Erreur lors de la suppression' });
                    return false;
                }
            },

            fetchDashboard: async () => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.get<DashboardStats>('/associations/dashboard');
                    if (response.success && response.data) {
                        set({
                            dashboardStats: response.data,
                            recentDonations: response.data.recentDonations || [],
                            isLoading: false,
                        });
                    } else {
                        set({ isLoading: false, error: response.error });
                    }
                } catch {
                    set({ isLoading: false, error: 'Impossible de charger le tableau de bord' });
                }
            },

            exportCSV: async () => {
                try {
                    const response = await api.get<string>('/associations/export-csv');
                    if (response.success && response.data) {
                        return response.data;
                    }
                    return null;
                } catch {
                    return null;
                }
            },

            clearError: () => set({ error: null }),
        }),
        {
            name: 'donapp-campaigns',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                campaigns: state.campaigns,
            }),
        }
    )
);
