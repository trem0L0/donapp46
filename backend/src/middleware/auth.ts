// ============================================
// DonApp Backend — JWT Auth Middleware
// ============================================

import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET must be defined in production environment');
    }
    console.warn('⚠️ using insecure default JWT_SECRET for development');
}
const JWT_SECRET = process.env.JWT_SECRET || 'donapp-dev-secret';

export interface JwtPayload {
    userId: string;
    email: string;
    role: 'donor' | 'association';
}

export interface AuthRequest extends Request {
    user?: JwtPayload;
}

/**
 * Middleware to verify JWT token
 */
export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            success: false,
            error: 'Token d\'authentification requis',
        });
        return;
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Token invalide ou expiré',
        });
    }
}

/**
 * Middleware to require a specific role
 */
export function requireRole(...roles: string[]) {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ success: false, error: 'Non authentifié' });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                error: 'Accès non autorisé pour ce rôle',
            });
            return;
        }

        next();
    };
}

/**
 * Optional authentication - doesn't fail if no token
 */
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
            req.user = decoded;
        } catch {
            // Token invalid, but optional - continue without user
        }
    }

    next();
}

/**
 * Generate JWT tokens
 */
export function generateTokens(payload: JwtPayload) {
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    const refreshToken = jwt.sign(
        payload,
        process.env.JWT_REFRESH_SECRET || 'donapp-refresh-secret',
        { expiresIn: '30d' }
    );

    return { token, refreshToken };
}
