import { Router, type Request, type Response } from 'express';
import { authenticate, signToken } from '../middleware/auth.js';
import { verifyUserPassword, getUserById } from '../services/userService.js';

const router = Router();

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ success: false, error: '用户名和密码不能为空' });
      return;
    }
    const user = verifyUserPassword(username, password);
    if (!user) {
      res.status(401).json({ success: false, error: '用户名或密码错误' });
      return;
    }
    const token = signToken({ id: user.id, username: user.username, role: user.role });
    res.json({ success: true, data: { token, user } });
  } catch (error) {
    res.status(500).json({ success: false, error: '登录失败' });
  }
});

router.post('/logout', (req: Request, res: Response): void => {
  res.json({ success: true, message: '已退出登录' });
});

router.get('/me', authenticate, (req: Request, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const user = getUserById(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, error: '用户不存在' });
      return;
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取用户信息失败' });
  }
});

export default router;
