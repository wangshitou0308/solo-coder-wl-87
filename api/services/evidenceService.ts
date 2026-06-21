import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDatabase } from '../db/index.js';
import type { Evidence, EvidenceType, EvidenceStatus } from '../../shared/types/index.js';
import { sha256, generateAesKey, aesEncrypt, aesDecrypt } from './cryptoService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const EVIDENCE_DIR = path.resolve(__dirname, '..', '..', 'data', 'evidence_files');

interface EvidenceRow {
  id: string;
  case_id: string;
  file_name: string;
  file_size: number;
  file_type: EvidenceType;
  mime_type: string;
  sha256: string;
  encrypted_path: string;
  encryption_key: string;
  collection_time: string;
  collection_location: string;
  description: string;
  uploaded_by: string;
  uploaded_at: string;
  status: EvidenceStatus;
  metadata_json: string | null;
}

function mapRow(row: EvidenceRow): Evidence {
  return {
    id: row.id,
    caseId: row.case_id,
    fileName: row.file_name,
    fileSize: row.file_size,
    fileType: row.file_type,
    mimeType: row.mime_type,
    sha256: row.sha256,
    encryptedPath: row.encrypted_path,
    encryptionKey: row.encryption_key,
    collectionTime: row.collection_time,
    collectionLocation: row.collection_location,
    description: row.description,
    uploadedBy: row.uploaded_by,
    uploadedAt: row.uploaded_at,
    status: row.status,
    metadata: row.metadata_json ? JSON.parse(row.metadata_json) : {},
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

function ensureEvidenceDir(): void {
  if (!fs.existsSync(EVIDENCE_DIR)) {
    fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  }
}

export interface CreateEvidenceInput {
  caseId: string;
  fileName: string;
  fileBuffer: Buffer;
  fileType: EvidenceType;
  mimeType: string;
  collectionTime: string;
  collectionLocation: string;
  description: string;
  uploadedBy: string;
  metadata?: Record<string, any>;
}

export function getEvidences(): Evidence[] {
  const db = getDatabase();
  const rows = db.prepare('SELECT * FROM evidence ORDER BY uploaded_at DESC').all() as EvidenceRow[];
  return rows.map(mapRow);
}

export function getEvidenceById(id: string): Evidence | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM evidence WHERE id = ?').get(id) as EvidenceRow | undefined;
  return row ? mapRow(row) : null;
}

export function getEvidencesByCaseId(caseId: string): Evidence[] {
  const db = getDatabase();
  const rows = db.prepare('SELECT * FROM evidence WHERE case_id = ? ORDER BY uploaded_at DESC').all(caseId) as EvidenceRow[];
  return rows.map(mapRow);
}

export function createEvidence(input: CreateEvidenceInput): Evidence {
  const db = getDatabase();
  ensureEvidenceDir();
  const id = generateId();
  const fileHash = sha256(input.fileBuffer);
  const aesKey = generateAesKey();
  const { encrypted, iv } = aesEncrypt(input.fileBuffer, aesKey);
  const caseDir = path.join(EVIDENCE_DIR, input.caseId);
  if (!fs.existsSync(caseDir)) {
    fs.mkdirSync(caseDir, { recursive: true });
  }
  const encryptedFileName = `${id}.enc`;
  const encryptedFilePath = path.join(caseDir, encryptedFileName);
  const ivHeader = Buffer.from(iv, 'hex');
  fs.writeFileSync(encryptedFilePath, Buffer.concat([ivHeader, encrypted]));
  const now = new Date().toISOString();
  const encryptedPath = `/data/evidence_files/${input.caseId}/${encryptedFileName}`;
  db.prepare(
    'INSERT INTO evidence (id, case_id, file_name, file_size, file_type, mime_type, sha256, encrypted_path, encryption_key, collection_time, collection_location, description, uploaded_by, uploaded_at, status, metadata_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.caseId,
    input.fileName,
    input.fileBuffer.length,
    input.fileType,
    input.mimeType,
    fileHash,
    encryptedPath,
    aesKey,
    input.collectionTime,
    input.collectionLocation,
    input.description,
    input.uploadedBy,
    now,
    'pending',
    input.metadata ? JSON.stringify(input.metadata) : null,
  );
  return getEvidenceById(id)!;
}

export function createEvidencesBatch(inputs: CreateEvidenceInput[]): Evidence[] {
  return inputs.map((input) => createEvidence(input));
}

export function lockEvidence(id: string): Evidence | null {
  const db = getDatabase();
  const existing = getEvidenceById(id);
  if (!existing) return null;
  db.prepare("UPDATE evidence SET status = 'locked' WHERE id = ?").run(id);
  return getEvidenceById(id);
}

export function updateEvidenceStatus(id: string, status: EvidenceStatus): Evidence | null {
  const db = getDatabase();
  const existing = getEvidenceById(id);
  if (!existing) return null;
  db.prepare('UPDATE evidence SET status = ? WHERE id = ?').run(status, id);
  return getEvidenceById(id);
}

export function getEvidenceDecryptedBuffer(id: string): Buffer | null {
  const evidence = getEvidenceById(id);
  if (!evidence) return null;
  const filePath = path.resolve(EVIDENCE_DIR, '..', '..', evidence.encryptedPath.replace(/^\/data\//, 'data/'));
  if (!fs.existsSync(filePath)) return null;
  const fileContent = fs.readFileSync(filePath);
  const ivHex = fileContent.subarray(0, 16).toString('hex');
  const encryptedData = fileContent.subarray(16);
  return aesDecrypt(encryptedData, evidence.encryptionKey, ivHex);
}
