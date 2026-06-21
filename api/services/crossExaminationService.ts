import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { CrossExamination } from '../../shared/types/index.js';
import { sha256, signData } from './cryptoService.js';
import { createChainNode } from './chainService.js';

interface CrossExaminationRow {
  id: string;
  evidence_id: string;
  chain_node_id: string;
  submitted_by: string;
  submitted_at: string;
  content: string;
  attachments_json: string | null;
  signature: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_result: 'pending' | 'accepted' | 'rejected';
  review_comment: string | null;
}

function mapRow(row: CrossExaminationRow): CrossExamination {
  return {
    id: row.id,
    evidenceId: row.evidence_id,
    chainNodeId: row.chain_node_id,
    submittedBy: row.submitted_by,
    submittedAt: row.submitted_at,
    content: row.content,
    attachments: row.attachments_json ? JSON.parse(row.attachments_json) : [],
    signature: row.signature,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    reviewResult: row.review_result,
    reviewComment: row.review_comment,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

export function getCrossExaminations(): CrossExamination[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM cross_examinations ORDER BY submitted_at DESC')
    .all() as CrossExaminationRow[];
  return rows.map(mapRow);
}

export function getCrossExaminationById(id: string): CrossExamination | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM cross_examinations WHERE id = ?')
    .get(id) as CrossExaminationRow | undefined;
  return row ? mapRow(row) : null;
}

export function getCrossExaminationsByEvidenceId(evidenceId: string): CrossExamination[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM cross_examinations WHERE evidence_id = ? ORDER BY submitted_at DESC')
    .all(evidenceId) as CrossExaminationRow[];
  return rows.map(mapRow);
}

export interface CreateCrossExaminationInput {
  evidenceId: string;
  caseId: string;
  submittedBy: string;
  content: string;
  attachments: Array<{ name: string; sha256: string }>;
  privateKeyPem: string;
}

export function createCrossExamination(input: CreateCrossExaminationInput): CrossExamination {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  const contentHash = sha256(`${input.evidenceId}:${input.content}:${now}`);
  const signature = signData(input.privateKeyPem, contentHash);
  const chainNode = createChainNode({
    evidenceId: input.evidenceId,
    caseId: input.caseId,
    nodeType: 'cross_examination',
    signedBy: input.submittedBy,
    privateKeyPem: input.privateKeyPem,
    data: { crossExaminationId: id },
  });
  db.prepare(
    'INSERT INTO cross_examinations (id, evidence_id, chain_node_id, submitted_by, submitted_at, content, attachments_json, signature, reviewed_by, reviewed_at, review_result, review_comment) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.evidenceId,
    chainNode.id,
    input.submittedBy,
    now,
    input.content,
    JSON.stringify(input.attachments),
    signature,
    null,
    null,
    'pending',
    null,
  );
  return getCrossExaminationById(id)!;
}

export interface ReviewCrossExaminationInput {
  reviewedBy: string;
  reviewResult: 'accepted' | 'rejected';
  reviewComment: string | null;
}

export function reviewCrossExamination(
  id: string,
  input: ReviewCrossExaminationInput,
): CrossExamination | null {
  const db = getDatabase();
  const existing = getCrossExaminationById(id);
  if (!existing) return null;
  db.prepare(
    'UPDATE cross_examinations SET reviewed_by = ?, reviewed_at = ?, review_result = ?, review_comment = ? WHERE id = ?',
  ).run(
    input.reviewedBy,
    new Date().toISOString(),
    input.reviewResult,
    input.reviewComment,
    id,
  );
  return getCrossExaminationById(id);
}
