import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getCrossExaminations,
  getCrossExaminationById,
  createCrossExamination,
  reviewCrossExamination,
} from '../services/crossExaminationService.js';

const router = Router();

router.get('/', authenticate, (req: Request, res: Response): void => {
  try {
    const ces = getCrossExaminations();
    res.json({ success: true, data: ces });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取质证列表失败' });
  }
});

router.post('/', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const { evidenceId, caseId, content, attachments, privateKeyPem } = req.body;
    if (!evidenceId || !caseId || !content || !privateKeyPem) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const ce = createCrossExamination({
      evidenceId,
      caseId,
      submittedBy: req.user.id,
      content,
      attachments: attachments || [],
      privateKeyPem,
    });
    res.status(201).json({ success: true, data: ce });
  } catch (error) {
    res.status(500).json({ success: false, error: '提交质证失败' });
  }
});

router.put('/:id/review', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const { id } = req.params;
    const { reviewResult, reviewComment } = req.body;
    if (!reviewResult) {
      res.status(400).json({ success: false, error: '缺少审查结果' });
      return;
    }
    const ce = reviewCrossExamination(id, {
      reviewedBy: req.user.id,
      reviewResult,
      reviewComment: reviewComment || null,
    });
    if (!ce) {
      res.status(404).json({ success: false, error: '质证记录不存在' });
      return;
    }
    res.json({ success: true, data: ce });
  } catch (error) {
    res.status(500).json({ success: false, error: '审查质证失败' });
  }
});

export default router;
