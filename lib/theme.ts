// ============================================
// DonApp — Design System (Light Mint/Green Theme)
// ============================================
import { Platform } from 'react-native';

export const Colors = {
    // Primary palette — modern indigo
    primary: '#6366f1',
    primaryLight: '#818cf8',
    primaryDark: '#4f46e5',
    primarySoft: 'rgba(99, 102, 241, 0.12)',

    // Accents — vibrant teal/coral
    accent: '#14b8a6',
    accentLight: '#2dd4bf',
    success: '#10b981',
    successDark: '#059669',
    warning: '#f59e0b',
    warningDark: '#d97706',
    error: '#ef4444',
    errorDark: '#dc2626',

    // Backgrounds — sleek slate / off-white
    background: '#f8fafc',
    backgroundSecondary: '#f1f5f9',
    backgroundTertiary: '#e2e8f0',
    surface: '#ffffff',
    surfaceLight: '#ffffff',

    // Dark cards (Premium look)
    darkCard: '#0f172a',
    darkCardLight: '#1e293b',
    darkCardBorder: '#334155',

    // Text (Slate palette for depth)
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    textInverse: '#ffffff',
    textOnDark: '#f8fafc',
    textOnDarkSecondary: '#cbd5e1',

    // Borders
    border: '#e2e8f0',
    borderLight: '#f1f5f9',

    // Gradients (used as arrays)
    gradientPrimary: ['#6366f1', '#818cf8'] as const,
    gradientBackground: ['#ffffff', '#f8fafc', '#f1f5f9'] as const,
    gradientSuccess: ['#10b981', '#34d399'] as const,
    gradientAccent: ['#14b8a6', '#2dd4bf'] as const,
    gradientDark: ['#0f172a', '#1e293b'] as const,

    // Glassmorphism (light)
    glass: 'rgba(255, 255, 255, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.6)',

    // Misc
    overlay: 'rgba(15, 23, 42, 0.4)',
    tabBarBg: '#ffffff',
    tabBarInactive: '#94a3b8',
} as const;

export const Fonts = {
    // Sizes
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 30,
    '3xl': 36,
    '4xl': 48,

    // Weights (React Native style)
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
};

export const Spacing = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
} as const;

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
} as const;

export const Shadows = {
    sm: Platform.select({
        web: { boxShadow: '0px 1px 3px rgba(0,0,0,0.06)' } as any,
        default: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 3,
            elevation: 1,
        },
    }),
    md: Platform.select({
        web: { boxShadow: '0px 2px 8px rgba(0,0,0,0.08)' } as any,
        default: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
        },
    }),
    lg: Platform.select({
        web: { boxShadow: '0px 4px 16px rgba(0,0,0,0.12)' } as any,
        default: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 6,
        },
    }),
    glow: (color: string) =>
        Platform.select({
            web: { boxShadow: `0px 0px 16px ${color}40` } as any,
            default: {
                shadowColor: color,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.25,
                shadowRadius: 16,
                elevation: 4,
            },
        }),
};

export const Animation = {
    fast: 150,
    normal: 300,
    slow: 500,
    spring: {
        damping: 15,
        stiffness: 120,
        mass: 1,
    },
} as const;
