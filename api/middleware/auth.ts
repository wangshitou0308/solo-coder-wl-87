import { type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { UserRole } from '../../shared/types/index.js';

const SECRET = 'judge-chain-secret-2024';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(payload: AuthUser, expiresIn: string | number = '24h'): string {
  return jwt.sign(payload, SECRET as jwt.Secret, { expiresIn } as jwt.SignOptions);
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: '未提供认证令牌' });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, SECRET) as AuthUser;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, error: '认证令牌无效或已过期' });
  }
}
