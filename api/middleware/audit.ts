import { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import type Database from 'better-sqlite3';
import type { UserRole } from '../../shared/types/index.js';

export interface AuditLogData {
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

function getIpAddress(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function getUserAgent(req: Request): string {
  return req.headers['user-agent'] || 'unknown';
}

function generateId(): string {
  return crypto.randomUUID();
}

export function createAuditLog(db: Database.Database, logData: AuditLogData): void {
  const stmt = db.prepare(
    'INSERT INTO audit_logs (id, user_id, username, role, action, resource_type, resource_id, ip_address, user_agent, request_params_json, response_status, timestamp, signature) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  stmt.run(
    generateId(),
    logData.userId,
    logData.username,
    logData.role,
    logData.action,
    logData.resourceType,
    logData.resourceId,
    logData.ipAddress,
    logData.userAgent,
    logData.requestParams ? JSON.stringify(logData.requestParams) : null,
    logData.responseStatus,
    new Date().toISOString(),
    logData.signature,
  );
}

export function auditMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();
  const originalSend = res.send;
  let responseStatus = 200;

  res.send = function (this: Response, ...args: any[]): Response {
    responseStatus = this.statusCode;
    return originalSend.apply(this, args);
  };

  res.on('finish', () => {
    const db = (req.app as any).locals.db as Database.Database | undefined;
    if (!db) return;

    const urlParts = req.path.split('/').filter(Boolean);
    const resourceType = urlParts[1] || 'unknown';
    const resourceId = urlParts[2] || null;

    let action = req.method.toLowerCase();
    if (urlParts[3]) {
      action = `${action}_${urlParts[3]}`;
    }

    const requestParams = {
      query: req.query,
      params: req.params,
      body: req.method !== 'GET' ? { ...req.body } : undefined,
    };

    const signature = crypto
      .createHash('sha256')
      .update(`${req.user?.id || 'anonymous'}:${action}:${resourceId || ''}:${startTime}`)
      .digest('hex');

    try {
      createAuditLog(db, {
        userId: req.user?.id || 'anonymous',
        username: req.user?.username || 'anonymous',
        role: req.user?.role || 'auditor',
        action,
        resourceType,
        resourceId,
        ipAddress: getIpAddress(req),
        userAgent: getUserAgent(req),
        requestParams,
        responseStatus,
        signature,
      });
    } catch {
      // ignore audit errors
    }
  });

  next();
}
