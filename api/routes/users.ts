import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../services/userService.js';
import { generateRsaKeyPair } from '../services/cryptoService.js';

const router = Router();

router.get('/', authenticate, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const users = getUsers();
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取用户列表失败' });
  }
});

router.post('/', authenticate, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { username, password, realName, role } = req.body;
    if (!username || !password || !realName || !role) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const { publicKey, privateKey } = generateRsaKeyPair();
    const user = createUser({
      username,
      password,
      realName,
      role,
      publicKey,
      privateKeyEncrypted: privateKey,
    });
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建用户失败' });
  }
});

router.put('/:id', authenticate, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const updated = updateUser(id, req.body);
    if (!updated) {
      res.status(404).json({ success: false, error: '用户不存在' });
      return;
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新用户失败' });
  }
});

router.delete('/:id', authenticate, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const deleted = deleteUser(id);
    if (!deleted) {
      res.status(404).json({ success: false, error: '用户不存在' });
      return;
    }
    res.json({ success: true, message: '用户已删除' });
  } catch (error) {
    res.status(500).json({ success: false, error: '删除用户失败' });
  }
});

export default router;
