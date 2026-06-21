import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { Alert } from '../../shared/types/index.js';

interface AlertRow {
  id: string;
  alert_type: 'chain_break' | 'hash_mismatch' | 'signature_invalid' | 'unauthorized_access';
  severity: 'critical' | 'high' | 'medium' | 'low';
  case_id: string | null;
  evidence_id: string | null;
  chain_node_id: string | null;
  description: string;
  detected_at: string;
  handled_by: string | null;
  handled_at: string | null;
  handle_result: string | null;
  status: 'pending' | 'handled' | 'dismissed';
}

function mapRow(row: AlertRow): Alert {
  return {
    id: row.id,
    alertType: row.alert_type,
    severity: row.severity,
    caseId: row.case_id,
    evidenceId: row.evidence_id,
    chainNodeId: row.chain_node_id,
    description: row.description,
    detectedAt: row.detected_at,
    handledBy: row.handled_by,
    handledAt: row.handled_at,
    handleResult: row.handle_result,
    status: row.status,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

export function getAlerts(): Alert[] {
  const db = getDatabase();
  const rows = db.prepare('SELECT * FROM alerts ORDER BY detected_at DESC').all() as AlertRow[];
  return rows.map(mapRow);
}

export function getAlertById(id: string): Alert | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id) as AlertRow | undefined;
  return row ? mapRow(row) : null;
}

export interface CreateAlertInput {
  alertType: 'chain_break' | 'hash_mismatch' | 'signature_invalid' | 'unauthorized_access';
  severity: 'critical' | 'high' | 'medium' | 'low';
  caseId: string | null;
  evidenceId: string | null;
  chainNodeId: string | null;
  description: string;
}

export function createAlert(input: CreateAlertInput): Alert {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO alerts (id, alert_type, severity, case_id, evidence_id, chain_node_id, description, detected_at, handled_by, handled_at, handle_result, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.alertType,
    input.severity,
    input.caseId,
    input.evidenceId,
    input.chainNodeId,
    input.description,
    now,
    null,
    null,
    null,
    'pending',
  );
  return getAlertById(id)!;
}

export interface HandleAlertInput {
  handledBy: string;
  handleResult: string;
  status?: 'handled' | 'dismissed';
}

export function handleAlert(id: string, input: HandleAlertInput): Alert | null {
  const db = getDatabase();
  const existing = getAlertById(id);
  if (!existing) return null;
  const status = input.status || 'handled';
  db.prepare(
    'UPDATE alerts SET handled_by = ?, handled_at = ?, handle_result = ?, status = ? WHERE id = ?',
  ).run(input.handledBy, new Date().toISOString(), input.handleResult, status, id);
  return getAlertById(id);
}
