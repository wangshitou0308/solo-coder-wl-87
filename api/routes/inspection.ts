import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import { runInspection, getInspectionRecords } from '../services/inspectionService.js';

const router = Router();

router.post(
  '/run',
  authenticate,
  requireRole('admin', 'auditor', 'evidence_manager'),
  (req: Request, res: Response): void => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: '未登录' });
        return;
      }
      const { triggeredBy } = req.body;
      const result = runInspection(triggeredBy || 'manual', req.user.id);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: '执行巡检失败' });
    }
  },
);

router.get(
  '/history',
  authenticate,
  requireRole('admin', 'auditor', 'evidence_manager'),
  (req: Request, res: Response): void => {
    try {
      const records = getInspectionRecords();
      res.json({ success: true, data: records });
    } catch (error) {
      res.status(500).json({ success: false, error: '获取巡检历史失败' });
    }
  },
);

export default router;
