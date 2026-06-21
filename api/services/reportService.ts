import { getDatabase } from '../db/index.js';
import type { UserRole } from '../../shared/types/index.js';
import { getCaseById } from './caseService.js';
import { getEvidencesByCaseId } from './evidenceService.js';
import { verifyChainIntegrity, getChainNodesByCaseId } from './chainService.js';
import { getAuditLogs } from './auditLogService.js';

export interface DashboardStats {
  totalCases: number;
  totalEvidence: number;
  healthyNodes: number;
  totalNodes: number;
  pendingAlerts: number;
  totalAlerts: number;
}

export function getDashboardStats(userId: string, role: UserRole): DashboardStats {
  const db = getDatabase();
  const casesRow = db.prepare('SELECT COUNT(*) as count FROM cases').get() as { count: number };
  const evidenceRow = db.prepare('SELECT COUNT(*) as count FROM evidence').get() as { count: number };
  const nodesRow = db.prepare('SELECT COUNT(*) as count FROM chain_nodes').get() as { count: number };
  const alertsRow = db.prepare('SELECT COUNT(*) as count FROM alerts').get() as { count: number };
  const pendingAlertsRow = db
    .prepare("SELECT COUNT(*) as count FROM alerts WHERE status = 'pending'")
    .get() as { count: number };
  const casesStmt = db.prepare('SELECT id FROM cases');
  const caseIds = casesStmt.all() as Array<{ id: string }>;
  let healthyNodes = 0;
  for (const c of caseIds) {
    const verification = verifyChainIntegrity(c.id);
    const caseNodes = getChainNodesByCaseId(c.id);
    healthyNodes += caseNodes.length - verification.invalidNodes.length;
  }
  return {
    totalCases: casesRow.count,
    totalEvidence: evidenceRow.count,
    healthyNodes,
    totalNodes: nodesRow.count,
    pendingAlerts: pendingAlertsRow.count,
    totalAlerts: alertsRow.count,
  };
}

export interface CaseReport {
  case: ReturnType<typeof getCaseById>;
  evidences: ReturnType<typeof getEvidencesByCaseId>;
  chainNodes: ReturnType<typeof getChainNodesByCaseId>;
  verification: ReturnType<typeof verifyChainIntegrity>;
}

export function getCaseReport(caseId: string): CaseReport | null {
  const caseItem = getCaseById(caseId);
  if (!caseItem) return null;
  const evidences = getEvidencesByCaseId(caseId);
  const chainNodes = getChainNodesByCaseId(caseId);
  const verification = verifyChainIntegrity(caseId);
  return { case: caseItem, evidences, chainNodes, verification };
}

export interface AuditReportFilters {
  from?: string;
  to?: string;
  userId?: string;
  action?: string;
}

export interface AuditReportItem {
  action: string;
  count: number;
}

export interface AuditReport {
  totalLogs: number;
  byAction: AuditReportItem[];
  byUser: AuditReportItem[];
  timeRange: { from: string | null; to: string | null };
}

export function getAuditReport(filters: AuditReportFilters = {}): AuditReport {
  const db = getDatabase();
  const auditLogs = getAuditLogs(filters);
  const byActionMap = new Map<string, number>();
  const byUserMap = new Map<string, number>();
  for (const log of auditLogs.items) {
    byActionMap.set(log.action, (byActionMap.get(log.action) || 0) + 1);
    byUserMap.set(log.username, (byUserMap.get(log.username) || 0) + 1);
  }
  return {
    totalLogs: auditLogs.total,
    byAction: Array.from(byActionMap.entries()).map(([action, count]) => ({ action, count })),
    byUser: Array.from(byUserMap.entries()).map(([action, count]) => ({ action, count })),
    timeRange: { from: filters.from || null, to: filters.to || null },
  };
}
