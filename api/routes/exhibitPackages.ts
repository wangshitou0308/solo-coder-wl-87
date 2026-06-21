import { Router, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticate } from '../middleware/auth.js';
import {
  getExhibitPackageById,
  generatePackage,
} from '../services/exhibitPackageService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKAGE_DIR = path.resolve(__dirname, '..', '..', 'data', 'exhibit_packages');

const router = Router();

router.post('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: '未登录' });
      return;
    }
    const { caseId, evidenceIds, options, privateKeyPem } = req.body;
    if (!caseId || !evidenceIds || !privateKeyPem) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const pkg = await generatePackage({
      caseId,
      evidenceIds,
      options: options || {},
      userId: req.user.id,
      privateKeyPem,
    });
    res.status(201).json({ success: true, data: pkg });
  } catch (error) {
    res.status(500).json({ success: false, error: '生成示证包失败' });
  }
});

router.get('/:id/download', authenticate, (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const pkg = getExhibitPackageById(id);
    if (!pkg) {
      res.status(404).json({ success: false, error: '示证包不存在' });
      return;
    }
    const fileName = pkg.filePath.split('/').pop() || `${id}.zip`;
    const fullPath = path.join(PACKAGE_DIR, fileName);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ success: false, error: '示证包文件不存在' });
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(fileName)}"`,
    );
    const stream = fs.createReadStream(fullPath);
    stream.pipe(res);
  } catch (error) {
    res.status(500).json({ success: false, error: '下载示证包失败' });
  }
});

export default router;
