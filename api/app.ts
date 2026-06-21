import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import apiRoutes from './routes/index.js';
import { initDatabase } from './db/index.js';
import { auditMiddleware } from './middleware/audit.js';
import { runSeed } from './db/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const UPLOAD_DIR = path.resolve(__dirname, '..', 'data', 'uploads');
const EVIDENCE_FILES_DIR = path.resolve(__dirname, '..', 'data', 'evidence_files');
const EXHIBIT_PACKAGES_DIR = path.resolve(__dirname, '..', 'data', 'exhibit_packages');
for (const dir of [UPLOAD_DIR, EVIDENCE_FILES_DIR, EXHIBIT_PACKAGES_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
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

export const upload = multer({ storage });

const app = express();

export let dbInitialized = false;

async function bootstrap(): Promise<void> {
  const db = await initDatabase();
  app.locals.db = db;

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (!userCount || userCount.count === 0) {
    console.log('Database is empty, running seed...');
    await runSeed();
    console.log('Seed completed successfully.');
  }

  dbInitialized = true;
  console.log('Database initialized.');
}

const bootstrapPromise = bootstrap();

app.use((req, res, next) => {
  if (dbInitialized) {
    next();
  } else {
    bootstrapPromise.then(() => next()).catch((err) => {
      console.error('Failed to initialize database:', err);
      res.status(500).json({ success: false, error: 'Database initialization failed' });
    });
  }
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api', auditMiddleware);
app.use('/api', apiRoutes);

app.use(
  '/api/health',
  (req: Request, res: Response, _next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    });
  },
);

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  });
});

export default app;
