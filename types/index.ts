// ============================================
// DonApp — TypeScript Type Definitions
// ============================================

// --- User & Auth ---
export type UserRole = 'donor' | 'association';

export interface User {
    id: string;
    email: string;
    role: UserRole;
    firstName?: string;
    lastName?: string;
    address?: string;
    phone?: string;
    createdAt: string;
}

export interface DonorProfile extends User {
    role: 'donor';
}

export interface AssociationProfile extends User {
    role: 'association';
    association: Association;
}

export interface Association {
    id: string;
    userId: string;
    name: string;
    rna?: string;
    siren?: string;
    address: string;
    email: string;
    legalRepresentative: string;
    iban: string;
    verified: boolean;
    logoUrl?: string;
    description?: string;
}

// --- Campaigns ---
export interface Campaign {
    id: string;
    associationId: string;
    association?: Association;
    title: string;
    description: string;
    imageUrl?: string;
    suggestedAmounts: number[];
    startDate: string;
    endDate?: string;
    active: boolean;
    totalCollected: number;
    donationCount: number;
    createdAt: string;
}

export interface CreateCampaignInput {
    title: string;
    description: string;
    imageUrl?: string;
    suggestedAmounts: number[];
    startDate?: string;
    endDate?: string;
}

// --- QR Code ---
export interface QRCodeData {
    associationId: string;
    campaignId: string;
    amounts?: number[];
    message?: string;
    version: number; // QR format version for forward compat
}

// --- Donations ---
export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type PaymentMethod = 'card' | 'apple_pay' | 'google_pay';

export interface Donation {
    id: string;
    donorId?: string;
    campaignId: string;
    associationId: string;
    amount: number;
    currency: string;
    status: DonationStatus;
    paymentMethod: PaymentMethod;
    stripePaymentId?: string;
    receiptId?: string;
    donorName?: string;
    donorEmail?: string;
    campaign?: Campaign;
    association?: Association;
    receipt?: FiscalReceipt;
    createdAt: string;
}

export interface CreateDonationInput {
    campaignId: string;
    amount: number;
    donorName?: string;
    donorEmail?: string;
    donorAddress?: string;
}

// --- Fiscal Receipts ---
export interface FiscalReceipt {
    id: string;
    donationId: string;
    receiptNumber: string;
    pdfUrl?: string;
    donorName: string;
    donorAddress: string;
    associationName: string;
    associationAddress: string;
    associationRNA?: string;
    associationSIREN?: string;
    amount: number;
    donationDate: string;
    paymentMethod: string;
    generatedAt: string;
}

// --- Donation History ---
export interface AnnualSummary {
    year: number;
    totalDonated: number;
    estimatedDeduction: number;
    donationCount: number;
}

// --- API Responses ---
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    clientSecret?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    total: number;
    page: number;
    limit: number;
}

// --- Auth ---
export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterDonorInput {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    address?: string;
    phone?: string;
}

export interface RegisterAssociationInput {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    associationName: string;
    rna?: string;
    siren?: string;
    associationAddress: string;
    associationEmail: string;
    legalRepresentative: string;
    iban: string;
    description?: string;
}

export interface AuthResponse {
    user: User;
    token: string;
    refreshToken: string;
}

// --- Dashboard Stats ---
export interface DashboardStats {
    totalCollected: number;
    donationCount: number;
    averageDonation: number;
    monthlyData: MonthlyData[];
    recentDonations: Donation[];
}

export interface MonthlyData {
    month: string;
    amount: number;
    count: number;
}
