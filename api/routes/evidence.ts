import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { authenticate } from '../middleware/auth.js';
import {
  getEvidences,
  getEvidenceById,
  createEvidencesBatch,
  lockEvidence,
  getEvidenceDecryptedBuffer,
} from '../services/evidenceService.js';
import type { EvidenceType } from '../../shared/types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'data', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({ storage });

const router = Router();

router.get('/', authenticate, (req: Request, res: Response): void => {
  try {
    const evidences = getEvidences();
    res.json({ success: true, data: evidences });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取证据列表失败' });
  }
});

router.post(
  '/upload',
  authenticate,
  upload.array('files'),
  (req: Request, res: Response): void => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: '未登录' });
        return;
      }
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        res.status(400).json({ success: false, error: '未上传文件' });
        return;
      }
      const { caseId, collectionTime, collectionLocation, description, fileType } = req.body;
      if (!caseId) {
        res.status(400).json({ success: false, error: '缺少案件ID' });
        return;
      }
      const inputs = files.map((file, index) => {
        const buffer = fs.readFileSync(file.path);
        const types = Array.isArray(fileType) ? fileType : [fileType];
        const times = Array.isArray(collectionTime) ? collectionTime : [collectionTime];
        const locations = Array.isArray(collectionLocation)
          ? collectionLocation
          : [collectionLocation];
        const descriptions = Array.isArray(description) ? description : [description];
        return {
          caseId,
          fileName: file.originalname,
          fileBuffer: buffer,
          fileType: (types[index] || types[0] || 'other') as EvidenceType,
          mimeType: file.mimetype,
          collectionTime: times[index] || times[0] || new Date().toISOString(),
          collectionLocation: locations[index] || locations[0] || '',
          description: descriptions[index] || descriptions[0] || '',
          uploadedBy: req.user!.id,
        };
      });
      const evidences = createEvidencesBatch(inputs);
      for (const file of files) {
        try {
          fs.unlinkSync(file.path);
        } catch {
          // ignore
        }
      }
      res.status(201).json({ success: true, data: evidences });
    } catch (error) {
      res.status(500).json({ success: false, error: '上传证据失败' });
    }
  },
);

router.get('/:id', authenticate, (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const evidence = getEvidenceById(id);
    if (!evidence) {
      res.status(404).json({ success: false, error: '证据不存在' });
      return;
    }
    res.json({ success: true, data: evidence });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取证据详情失败' });
  }
});

router.get('/:id/download', authenticate, (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const evidence = getEvidenceById(id);
    if (!evidence) {
      res.status(404).json({ success: false, error: '证据不存在' });
      return;
    }
    const buffer = getEvidenceDecryptedBuffer(id);
    if (!buffer) {
      res.status(404).json({ success: false, error: '证据文件不存在' });
      return;
    }
    res.setHeader('Content-Type', evidence.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(evidence.fileName)}"`,
    );
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ success: false, error: '下载证据失败' });
  }
});

router.put('/:id/lock', authenticate, (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const evidence = lockEvidence(id);
    if (!evidence) {
      res.status(404).json({ success: false, error: '证据不存在' });
      return;
    }
    res.json({ success: true, data: evidence });
  } catch (error) {
    res.status(500).json({ success: false, error: '锁定证据失败' });
  }
});

export default router;
