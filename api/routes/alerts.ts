import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getAlerts, getAlertById, handleAlert } from '../services/alertService.js';

const router = Router();

router.get('/', authenticate, (req: Request, res: Response): void => {
  try {
    const alerts = getAlerts();
    res.json({ success: true, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取预警列表失败' });
  }
});

router.put('/:id/handle', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const { id } = req.params;
    const { handleResult, status } = req.body;
    if (!handleResult) {
      res.status(400).json({ success: false, error: '缺少处理结果' });
      return;
    }
    const alert = handleAlert(id, {
      handledBy: req.user.id,
      handleResult,
      status,
    });
    if (!alert) {
      res.status(404).json({ success: false, error: '预警不存在' });
      return;
    }
    res.json({ success: true, data: alert });
  } catch (error) {
    res.status(500).json({ success: false, error: '处理预警失败' });
  }
});

export default router;
