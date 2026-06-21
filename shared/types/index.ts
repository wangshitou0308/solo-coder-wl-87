export type UserRole = 'admin' | 'investigator' | 'evidence_manager' | 'lawyer' | 'judge' | 'auditor';

export interface User {
  id: string;
  username: string;
  realName: string;
  role: UserRole;
  publicKey: string;
  createdAt: string;
  lastLoginAt: string | null;
  status: 'active' | 'disabled';
}

export interface Case {
  id: string;
  caseNumber: string;
  caseName: string;
  description: string;
  createdBy: string;
  createdAt: string;
  status: 'active' | 'closed';
}

export type EvidenceType = 'document' | 'image' | 'video' | 'audio' | 'email' | 'database' | 'other';
export type EvidenceStatus = 'pending' | 'verified' | 'locked' | 'compromised';

export interface Evidence {
  id: string;
  caseId: string;
  fileName: string;
  fileSize: number;
  fileType: EvidenceType;
  mimeType: string;
  sha256: string;
  encryptedPath: string;
  encryptionKey: string;
  collectionTime: string;
  collectionLocation: string;
  description: string;
  uploadedBy: string;
  uploadedAt: string;
  status: EvidenceStatus;
  metadata: Record<string, any>;
}

export interface ChainNode {
  id: string;
  evidenceId: string;
  caseId: string;
  nodeType: 'evidence' | 'cross_examination' | 'merge' | 'verification';
  previousHashes: string[];
  nodeHash: string;
  timestamp: string;
  signedBy: string;
  signature: string;
  branchId: string;
  sequence: number;
  data: Record<string, any>;
}

export interface CrossExamination {
  id: string;
  evidenceId: string;
  chainNodeId: string;
  submittedBy: string;
  submittedAt: string;
  content: string;
  attachments: Array<{name: string; sha256: string}>;
  signature: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewResult: 'pending' | 'accepted' | 'rejected';
  reviewComment: string | null;
}

export interface AuditLog {
  id: string;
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
  timestamp: string;
  signature: string;
}

export interface Alert {
  id: string;
  alertType: 'chain_break' | 'hash_mismatch' | 'signature_invalid' | 'unauthorized_access';
  severity: 'critical' | 'high' | 'medium' | 'low';
  caseId: string | null;
  evidenceId: string | null;
  chainNodeId: string | null;
  description: string;
  detectedAt: string;
  handledBy: string | null;
  handledAt: string | null;
  handleResult: string | null;
  status: 'pending' | 'handled' | 'dismissed';
}

export interface InspectionRecord {
  id: string;
  startedAt: string;
  finishedAt: string;
  triggeredBy: 'scheduled' | 'manual';
  totalNodes: number;
  validNodes: number;
  invalidNodes: number;
  alertsGenerated: number;
  result: 'passed' | 'failed';
}

export interface ExhibitPackage {
  id: string;
  caseId: string;
  generatedBy: string;
  generatedAt: string;
  evidenceIds: string[];
  includeOriginalFiles: boolean;
  includeChainDiagram: boolean;
  includeCrossExaminations: boolean;
  includeAuditTrail: boolean;
  packageHash: string;
  signature: string;
  filePath: string;
  fileSize: number;
}

export interface UserWithSecrets extends User {
  passwordHash: string;
  privateKeyEncrypted: string;
}
