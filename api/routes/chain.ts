import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getChainDag,
  mergeBranches,
  verifyChainIntegrity,
} from '../services/chainService.js';
import { getUserById } from '../services/userService.js';

const router = Router();

router.get('/:caseId', authenticate, (req: Request, res: Response): void => {
  try {
    const { caseId } = req.params;
    const dag = getChainDag(caseId);
    const verification = verifyChainIntegrity(caseId);
    res.json({ success: true, data: { dag, verification } });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取链数据失败' });
  }
});

router.post('/merge', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const { branchNodeIds, caseId, privateKeyPem } = req.body;
    if (!branchNodeIds || !caseId || !privateKeyPem) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const user = getUserById(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, error: '用户不存在' });
      return;
    }
    const node = mergeBranches(branchNodeIds, req.user.id, privateKeyPem, caseId);
    res.status(201).json({ success: true, data: node });
  } catch (error) {
    res.status(500).json({ success: false, error: '合并分支失败' });
  }
});

export default router;
