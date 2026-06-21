import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { InspectionRecord } from '../../shared/types/index.js';
import { verifyChainIntegrity } from './chainService.js';
import { getCases } from './caseService.js';
import { createAlert, getAlerts } from './alertService.js';
import { updateEvidenceStatus } from './evidenceService.js';

interface InspectionRecordRow {
  id: string;
  started_at: string;
  finished_at: string;
  triggered_by: 'scheduled' | 'manual';
  total_nodes: number;
  valid_nodes: number;
  invalid_nodes: number;
  alerts_generated: number;
  result: 'passed' | 'failed';
}

function mapRow(row: InspectionRecordRow): InspectionRecord {
  return {
    id: row.id,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    triggeredBy: row.triggered_by,
    totalNodes: row.total_nodes,
    validNodes: row.valid_nodes,
    invalidNodes: row.invalid_nodes,
    alertsGenerated: row.alerts_generated,
    result: row.result,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

export function getInspectionRecords(): InspectionRecord[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM inspection_records ORDER BY started_at DESC')
    .all() as InspectionRecordRow[];
  return rows.map(mapRow);
}

export function getInspectionRecordById(id: string): InspectionRecord | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM inspection_records WHERE id = ?')
    .get(id) as InspectionRecordRow | undefined;
  return row ? mapRow(row) : null;
}

export interface RunInspectionResult {
  record: InspectionRecord;
  alertsCreated: number;
}

export function runInspection(
  triggeredBy: 'scheduled' | 'manual',
  userId?: string,
): RunInspectionResult {
  const db = getDatabase();
  const id = generateId();
  const startedAt = new Date().toISOString();
  const cases = getCases();
  let totalNodes = 0;
  let validNodes = 0;
  let invalidNodes = 0;
  const alertsBefore = getAlerts().length;
  for (const caseItem of cases) {
    const verification = verifyChainIntegrity(caseItem.id);
    const chainNodesQuery = db
      .prepare('SELECT COUNT(*) as count FROM chain_nodes WHERE case_id = ?')
      .get(caseItem.id) as { count: number };
    totalNodes += chainNodesQuery.count;
    validNodes += chainNodesQuery.count - verification.invalidNodes.length;
    invalidNodes += verification.invalidNodes.length;
    for (let i = 0; i < verification.errors.length; i++) {
      const error = verification.errors[i];
      const invalidNodeId = verification.invalidNodes[i];
      let severity: 'critical' | 'high' | 'medium' | 'low' = 'high';
      let alertType:
        | 'chain_break'
        | 'hash_mismatch'
        | 'signature_invalid'
        | 'unauthorized_access' = 'chain_break';
      if (error.includes('签名')) {
        alertType = 'signature_invalid';
        severity = 'critical';
      } else if (error.includes('哈希')) {
        alertType = 'hash_mismatch';
        severity = 'critical';
      }
      createAlert({
        alertType,
        severity,
        caseId: caseItem.id,
        evidenceId: null,
        chainNodeId: invalidNodeId || null,
        description: `巡检发现: ${error}`,
      });
    }
    if (!verification.valid) {
      const evidencesStmt = db.prepare(
        'SELECT id FROM evidence WHERE case_id = ? AND status != ?',
      );
      const evidenceRows = evidencesStmt.all(
        caseItem.id,
        'compromised',
      ) as Array<{ id: string }>;
      for (const er of evidenceRows) {
        updateEvidenceStatus(er.id, 'compromised');
      }
    }
  }
  const alertsAfter = getAlerts().length;
  const alertsGenerated = alertsAfter - alertsBefore;
  const finishedAt = new Date().toISOString();
  const result = invalidNodes === 0 ? 'passed' : 'failed';
  db.prepare(
    'INSERT INTO inspection_records (id, started_at, finished_at, triggered_by, total_nodes, valid_nodes, invalid_nodes, alerts_generated, result) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    startedAt,
    finishedAt,
    triggeredBy,
    totalNodes,
    validNodes,
    invalidNodes,
    alertsGenerated,
    result,
  );
  return {
    record: getInspectionRecordById(id)!,
    alertsCreated: alertsGenerated,
  };
}
