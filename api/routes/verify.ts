import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { authenticate } from '../middleware/auth.js';
import { sha256, verifySignature } from '../services/cryptoService.js';
import { getEvidenceById, getEvidenceDecryptedBuffer } from '../services/evidenceService.js';
import { verifyChainIntegrity } from '../services/chainService.js';
import { getExhibitPackageById } from '../services/exhibitPackageService.js';
import { getUserById } from '../services/userService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const VERIFY_DIR = path.resolve(__dirname, '..', '..', 'data', 'verify_temp');

if (!fs.existsSync(VERIFY_DIR)) {
  fs.mkdirSync(VERIFY_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, VERIFY_DIR);
  },
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

const router = Router();

router.post(
  '/hash',
  authenticate,
  upload.single('file'),
  (req: Request, res: Response): void => {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, error: '未上传文件' });
        return;
      }
      const buffer = fs.readFileSync(req.file.path);
      const fileHash = sha256(buffer);
      const { expectedHash } = req.body;
      const match = expectedHash ? fileHash === expectedHash : true;
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        // ignore
      }
      res.json({ success: true, data: { hash: fileHash, match, expectedHash } });
    } catch (error) {
      res.status(500).json({ success: false, error: '哈希验证失败' });
    }
  },
);

router.post('/chain', authenticate, (req: Request, res: Response): void => {
  try {
    const { caseId, evidenceId } = req.body;
    if (!caseId && !evidenceId) {
      res.status(400).json({ success: false, error: '缺少caseId或evidenceId' });
      return;
    }
    let targetCaseId = caseId;
    if (evidenceId && !caseId) {
      const evidence = getEvidenceById(evidenceId);
      if (!evidence) {
        res.status(404).json({ success: false, error: '证据不存在' });
        return;
      }
      targetCaseId = evidence.caseId;
    }
    const verification = verifyChainIntegrity(targetCaseId);
    let evidenceMatch = true;
    let evidenceHash = '';
    if (evidenceId) {
      const evidence = getEvidenceById(evidenceId);
      if (evidence) {
        const decrypted = getEvidenceDecryptedBuffer(evidenceId);
        if (decrypted) {
          evidenceHash = sha256(decrypted);
          evidenceMatch = evidenceHash === evidence.sha256;
        }
      }
    }
    res.json({
      success: true,
      data: {
        chainVerification: verification,
        evidenceHash,
        evidenceMatch,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: '链验证失败' });
  }
});

router.post(
  '/exhibit-package',
  authenticate,
  upload.single('package'),
  (req: Request, res: Response): void => {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, error: '未上传示证包' });
        return;
      }
      const { packageId } = req.body;
      if (!packageId) {
        res.status(400).json({ success: false, error: '缺少packageId' });
        return;
      }
      const pkg = getExhibitPackageById(packageId);
      if (!pkg) {
        res.status(404).json({ success: false, error: '示证包不存在' });
        return;
      }
      const buffer = fs.readFileSync(req.file.path);
      const fileHash = sha256(buffer);
      const hashMatch = fileHash === pkg.packageHash;
      const generator = getUserById(pkg.generatedBy);
      let signatureValid = false;
      if (generator) {
        signatureValid = verifySignature(
          generator.publicKey,
          pkg.packageHash,
          pkg.signature,
        );
      }
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        // ignore
      }
      res.json({
        success: true,
        data: {
          packageHash: fileHash,
          expectedHash: pkg.packageHash,
          hashMatch,
          signatureValid,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: '示证包验证失败' });
    }
  },
);

export default router;
