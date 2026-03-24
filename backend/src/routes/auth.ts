// ============================================
// DonApp Backend — Auth Routes
// ============================================

import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticate, AuthRequest, generateTokens } from '../middleware/auth';
import { validateBody } from '../middleware/validation';

const router = Router();

// --- Validation schemas ---
const registerSchema = z.object({
    email: z.string().email('Email invalide'),
    password: z.string().min(8, '8 caractères minimum'),
    role: z.enum(['donor', 'association']),
    firstName: z.string().min(1, 'Prénom requis'),
    lastName: z.string().min(1, 'Nom requis'),
    address: z.string().optional(),
    phone: z.string().optional(),
    // Association-specific fields
    associationName: z.string().optional(),
    rna: z.string().optional(),
    siren: z.string().optional(),
    associationAddress: z.string().optional(),
    associationEmail: z.string().email().optional(),
    legalRepresentative: z.string().optional(),
    iban: z.string().optional(),
    description: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email('Email invalide'),
    password: z.string().min(1, 'Mot de passe requis'),
});

// --- POST /api/auth/register ---
router.post('/register', validateBody(registerSchema), async (req, res) => {
    try {
        const {
            email, password, role, firstName, lastName, address, phone,
            associationName, rna, siren, associationAddress, associationEmail,
            legalRepresentative, iban, description,
        } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            res.status(409).json({
                success: false,
                error: 'Un compte avec cet email existe déjà',
            });
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                role,
                firstName,
                lastName,
                address,
                phone,
            },
        });

        // Create association profile if role is association
        if (role === 'association') {
            if (!associationName || !associationAddress || !associationEmail || !legalRepresentative || !iban) {
                res.status(400).json({
                    success: false,
                    error: 'Informations de l\'association incomplètes',
                });
                return;
            }

            await prisma.association.create({
                data: {
                    userId: user.id,
                    name: associationName,
                    rna,
                    siren,
                    address: associationAddress,
                    email: associationEmail,
                    legalRepresentative,
                    iban,
                    description,
                },
            });
        }

        // Generate tokens
        const tokens = generateTokens({
            userId: user.id,
            email: user.email,
            role: user.role as 'donor' | 'association',
        });

        // Return user without password
        const { password: _, ...userWithoutPassword } = user;

        res.status(201).json({
            success: true,
            data: {
                user: userWithoutPassword,
                ...tokens,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, error: 'Erreur lors de l\'inscription' });
    }
});

// --- POST /api/auth/login ---
router.post('/login', validateBody(loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
            include: { association: true },
        });

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Email ou mot de passe incorrect',
            });
            return;
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            res.status(401).json({
                success: false,
                error: 'Email ou mot de passe incorrect',
            });
            return;
        }

        const tokens = generateTokens({
            userId: user.id,
            email: user.email,
            role: user.role as 'donor' | 'association',
        });

        const { password: _, ...userWithoutPassword } = user;

        res.json({
            success: true,
            data: {
                user: userWithoutPassword,
                ...tokens,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, error: 'Erreur de connexion' });
    }
});

// --- POST /api/auth/refresh ---
router.post('/refresh', async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json({ success: false, error: 'Refresh token requis' });
            return;
        }

        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET || 'donapp-refresh-secret'
        );

        const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
        if (!user) {
            res.status(401).json({ success: false, error: 'Utilisateur introuvable' });
            return;
        }

        const tokens = generateTokens({
            userId: user.id,
            email: user.email,
            role: user.role as 'donor' | 'association',
        });

        res.json({ success: true, data: tokens });
    } catch (error) {
        res.status(401).json({ success: false, error: 'Token de rafraîchissement invalide' });
    }
});

// --- GET /api/auth/me ---
router.get('/me', authenticate, async (req: AuthRequest, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.userId },
            include: { association: true },
        });

        if (!user) {
            res.status(404).json({ success: false, error: 'Utilisateur introuvable' });
            return;
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({ success: true, data: userWithoutPassword });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
});

export default router;
