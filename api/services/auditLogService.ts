import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { AuditLog, UserRole } from '../../shared/types/index.js';

interface AuditLogRow {
  id: string;
  user_id: string;
  username: string;
  role: UserRole;
  action: string;
  resource_type: string;
  resource_id: string | null;
  ip_address: string;
  user_agent: string;
  request_params_json: string | null;
  response_status: number;
  timestamp: string;
  signature: string;
}

function mapRow(row: AuditLogRow): AuditLog {
  return {
    id: row.id,
    userId: row.user_id,
    username: row.username,
    role: row.role,
    action: row.action,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    requestParams: row.request_params_json ? JSON.parse(row.request_params_json) : null,
    responseStatus: row.response_status,
    timestamp: row.timestamp,
    signature: row.signature,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

export interface AuditLogFilters {
  userId?: string;
  role?: UserRole;
  action?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface AuditLogListResult {
  items: AuditLog[];
  total: number;
  page: number;
  pageSize: number;
}

export function getAuditLogs(filters: AuditLogFilters = {}): AuditLogListResult {
  const db = getDatabase();
  const page = filters.page || 1;
  const pageSize = filters.pageSize || 20;
  const conditions: string[] = [];
  const params: any[] = [];
  if (filters.userId) {
    conditions.push('user_id = ?');
    params.push(filters.userId);
  }
  if (filters.role) {
    conditions.push('role = ?');
    params.push(filters.role);
  }
  if (filters.action) {
    conditions.push('action LIKE ?');
    params.push(`%${filters.action}%`);
  }
  if (filters.from) {
    conditions.push('timestamp >= ?');
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push('timestamp <= ?');
    params.push(filters.to);
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const countRow = db
    .prepare(`SELECT COUNT(*) as count FROM audit_logs ${whereClause}`)
    .get(...params) as { count: number };
  const total = countRow.count;
  const offset = (page - 1) * pageSize;
  const rows = db
    .prepare(
      `SELECT * FROM audit_logs ${whereClause} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, offset) as AuditLogRow[];
  return {
    items: rows.map(mapRow),
    total,
    page,
    pageSize,
  };
}

export function getAuditLogById(id: string): AuditLog | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM audit_logs WHERE id = ?').get(id) as AuditLogRow | undefined;
  return row ? mapRow(row) : null;
}

export interface CreateAuditLogInput {
  userId: string;
  username: string;
  role: UserRole;
  action: string;
  resourceType: string;
  resourceId: string | null;
  ipAddress: string;
  userAgent: string;
  requestParams: Record<string, any> | null;
  responseStatus: number;
  signature: string;
}

export function createAuditLog(input: CreateAuditLogInput): AuditLog {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO audit_logs (id, user_id, username, role, action, resource_type, resource_id, ip_address, user_agent, request_params_json, response_status, timestamp, signature) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.userId,
    input.username,
    input.role,
    input.action,
    input.resourceType,
    input.resourceId,
    input.ipAddress,
    input.userAgent,
    input.requestParams ? JSON.stringify(input.requestParams) : null,
    input.responseStatus,
    now,
    input.signature,
  );
  return getAuditLogById(id)!;
}
