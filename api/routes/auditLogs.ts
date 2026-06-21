import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import { getAuditLogs } from '../services/auditLogService.js';
import type { UserRole } from '../../shared/types/index.js';

const router = Router();

router.get(
  '/',
  authenticate,
  requireRole('admin', 'auditor'),
  (req: Request, res: Response): void => {
    try {
      const { userId, role, action, from, to, page, pageSize } = req.query;
      const result = getAuditLogs({
        userId: userId as string | undefined,
        role: role as UserRole | undefined,
        action: action as string | undefined,
        from: from as string | undefined,
        to: to as string | undefined,
        page: page ? parseInt(page as string, 10) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string, 10) : undefined,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: '获取审计日志失败' });
    }
  },
);

export default router;
