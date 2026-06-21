import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import archiver from 'archiver';
import { getDatabase } from '../db/index.js';
import type { ExhibitPackage } from '../../shared/types/index.js';
import { sha256, signData } from './cryptoService.js';
import { getCaseById } from './caseService.js';
import { getEvidenceById, getEvidenceDecryptedBuffer } from './evidenceService.js';
import { getChainDag } from './chainService.js';
import { getCrossExaminationsByEvidenceId } from './crossExaminationService.js';
import { getAuditLogs } from './auditLogService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKAGE_DIR = path.resolve(__dirname, '..', '..', 'data', 'exhibit_packages');

interface ExhibitPackageRow {
  id: string;
  case_id: string;
  generated_by: string;
  generated_at: string;
  evidence_ids_json: string;
  include_original_files: number;
  include_chain_diagram: number;
  include_cross_examinations: number;
  include_audit_trail: number;
  package_hash: string;
  signature: string;
  file_path: string;
  file_size: number;
}

function mapRow(row: ExhibitPackageRow): ExhibitPackage {
  return {
    id: row.id,
    caseId: row.case_id,
    generatedBy: row.generated_by,
    generatedAt: row.generated_at,
    evidenceIds: JSON.parse(row.evidence_ids_json),
    includeOriginalFiles: row.include_original_files === 1,
    includeChainDiagram: row.include_chain_diagram === 1,
    includeCrossExaminations: row.include_cross_examinations === 1,
    includeAuditTrail: row.include_audit_trail === 1,
    packageHash: row.package_hash,
    signature: row.signature,
    filePath: row.file_path,
    fileSize: row.file_size,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

function ensurePackageDir(): void {
  if (!fs.existsSync(PACKAGE_DIR)) {
    fs.mkdirSync(PACKAGE_DIR, { recursive: true });
  }
}

export function getExhibitPackages(): ExhibitPackage[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM exhibit_packages ORDER BY generated_at DESC')
    .all() as ExhibitPackageRow[];
  return rows.map(mapRow);
}

export function getExhibitPackageById(id: string): ExhibitPackage | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM exhibit_packages WHERE id = ?')
    .get(id) as ExhibitPackageRow | undefined;
  return row ? mapRow(row) : null;
}

export interface GeneratePackageOptions {
  includeOriginalFiles?: boolean;
  includeChainDiagram?: boolean;
  includeCrossExaminations?: boolean;
  includeAuditTrail?: boolean;
}

export interface GeneratePackageInput {
  caseId: string;
  evidenceIds: string[];
  options: GeneratePackageOptions;
  userId: string;
  privateKeyPem: string;
}

function createZip(
  outputPath: string,
  content: { path: string; data: Buffer | string }[],
): Promise<number> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip');
    output.on('close', () => {
      resolve(archive.pointer());
    });
    archive.on('error', (err) => reject(err));
    archive.pipe(output);
    for (const item of content) {
      archive.append(item.data, { name: item.path });
    }
    archive.finalize();
  });
}

export async function generatePackage(input: GeneratePackageInput): Promise<ExhibitPackage> {
  const db = getDatabase();
  ensurePackageDir();
  const id = generateId();
  const now = new Date().toISOString();
  const caseItem = getCaseById(input.caseId);
  if (!caseItem) {
    throw new Error('案件不存在');
  }
  const options = {
    includeOriginalFiles: input.options.includeOriginalFiles ?? true,
    includeChainDiagram: input.options.includeChainDiagram ?? true,
    includeCrossExaminations: input.options.includeCrossExaminations ?? true,
    includeAuditTrail: input.options.includeAuditTrail ?? true,
  };
  const packageContents: { path: string; data: Buffer | string }[] = [];
  const manifest: Record<string, any> = {
    packageId: id,
    caseId: input.caseId,
    generatedAt: now,
    generatedBy: input.userId,
    options,
    evidences: [],
  };
  for (const eid of input.evidenceIds) {
    const evidence = getEvidenceById(eid);
    if (!evidence) continue;
    manifest.evidences.push({
      id: evidence.id,
      fileName: evidence.fileName,
      sha256: evidence.sha256,
      fileSize: evidence.fileSize,
      fileType: evidence.fileType,
      collectionTime: evidence.collectionTime,
      description: evidence.description,
    });
    if (options.includeOriginalFiles) {
      const decrypted = getEvidenceDecryptedBuffer(eid);
      if (decrypted) {
        packageContents.push({
          path: `evidence/${evidence.fileName}`,
          data: decrypted,
        });
      }
    }
    if (options.includeCrossExaminations) {
      const ces = getCrossExaminationsByEvidenceId(eid);
      packageContents.push({
        path: `cross_examinations/${eid}.json`,
        data: JSON.stringify(ces, null, 2),
      });
    }
  }
  if (options.includeChainDiagram) {
    const dag = getChainDag(input.caseId);
    packageContents.push({
      path: 'chain_diagram.json',
      data: JSON.stringify(dag, null, 2),
    });
  }
  if (options.includeAuditTrail) {
    const auditLogs = getAuditLogs({}).items;
    packageContents.push({
      path: 'audit_trail.json',
      data: JSON.stringify(auditLogs, null, 2),
    });
  }
  packageContents.push({
    path: 'case_info.json',
    data: JSON.stringify(caseItem, null, 2),
  });
  const manifestStr = JSON.stringify(manifest, null, 2);
  packageContents.push({ path: 'manifest.json', data: manifestStr });
  const packageHash = sha256(manifestStr);
  const signature = signData(input.privateKeyPem, packageHash);
  packageContents.push({
    path: 'signature.txt',
    data: signature,
  });
  const fileName = `${input.caseId}_${id.slice(0, 8)}.zip`;
  const filePath = `/data/exhibit_packages/${fileName}`;
  const fullPath = path.join(PACKAGE_DIR, fileName);
  const fileSize = await createZip(fullPath, packageContents);
  db.prepare(
    'INSERT INTO exhibit_packages (id, case_id, generated_by, generated_at, evidence_ids_json, include_original_files, include_chain_diagram, include_cross_examinations, include_audit_trail, package_hash, signature, file_path, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.caseId,
    input.userId,
    now,
    JSON.stringify(input.evidenceIds),
    options.includeOriginalFiles ? 1 : 0,
    options.includeChainDiagram ? 1 : 0,
    options.includeCrossExaminations ? 1 : 0,
    options.includeAuditTrail ? 1 : 0,
    packageHash,
    signature,
    filePath,
    fileSize,
  );
  return getExhibitPackageById(id)!;
}
