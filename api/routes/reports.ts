import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import {
  getDashboardStats,
  getCaseReport,
  getAuditReport,
} from '../services/reportService.js';

const router = Router();

router.get('/stats/dashboard', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const stats = getDashboardStats(req.user.id, req.user.role);
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取仪表盘统计失败' });
  }
});

router.get('/case/:caseId', authenticate, (req: Request, res: Response): void => {
  try {
    const { caseId } = req.params;
    const report = getCaseReport(caseId);
    if (!report) {
      res.status(404).json({ success: false, error: '案件不存在' });
      return;
    }
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取案件报告失败' });
  }
});

router.get(
  '/audit',
  authenticate,
  requireRole('admin', 'auditor'),
  (req: Request, res: Response): void => {
    try {
      const { from, to, userId, action } = req.query;
      const report = getAuditReport({
        from: from as string | undefined,
        to: to as string | undefined,
        userId: userId as string | undefined,
        action: action as string | undefined,
      });
      res.json({ success: true, data: report });
    } catch (error) {
      res.status(500).json({ success: false, error: '获取审计报告失败' });
    }
  },
);

export default router;
