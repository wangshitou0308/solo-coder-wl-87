import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getCases, getCaseById, createCase } from '../services/caseService.js';

const router = Router();

router.get('/', authenticate, (req: Request, res: Response): void => {
  try {
    const cases = getCases();
    res.json({ success: true, data: cases });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取案件列表失败' });
  }
});

router.post('/', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const { caseNumber, caseName, description } = req.body;
    if (!caseNumber || !caseName) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const caseItem = createCase({
      caseNumber,
      caseName,
      description: description || '',
      createdBy: req.user.id,
    });
    res.status(201).json({ success: true, data: caseItem });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建案件失败' });
  }
});

router.get('/:id', authenticate, (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const caseItem = getCaseById(id);
    if (!caseItem) {
      res.status(404).json({ success: false, error: '案件不存在' });
      return;
    }
    res.json({ success: true, data: caseItem });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取案件详情失败' });
  }
});

export default router;
