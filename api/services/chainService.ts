import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { ChainNode, Evidence } from '../../shared/types/index.js';
import { sha256, signData, verifySignature } from './cryptoService.js';
import { getEvidenceById } from './evidenceService.js';
import { getUserById } from './userService.js';

interface ChainNodeRow {
  id: string;
  evidence_id: string | null;
  case_id: string;
  node_type: 'evidence' | 'cross_examination' | 'merge' | 'verification';
  previous_hashes_json: string;
  node_hash: string;
  timestamp: string;
  signed_by: string;
  signature: string;
  branch_id: string;
  sequence: number;
  node_data_json: string | null;
}

function mapRow(row: ChainNodeRow): ChainNode {
  return {
    id: row.id,
    evidenceId: row.evidence_id || '',
    caseId: row.case_id,
    nodeType: row.node_type,
    previousHashes: JSON.parse(row.previous_hashes_json),
    nodeHash: row.node_hash,
    timestamp: row.timestamp,
    signedBy: row.signed_by,
    signature: row.signature,
    branchId: row.branch_id,
    sequence: row.sequence,
    data: row.node_data_json ? JSON.parse(row.node_data_json) : {},
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

export function getChainNodesByCaseId(caseId: string): ChainNode[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM chain_nodes WHERE case_id = ? ORDER BY branch_id, sequence')
    .all(caseId) as ChainNodeRow[];
  return rows.map(mapRow);
}

export function getChainNodeById(id: string): ChainNode | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM chain_nodes WHERE id = ?').get(id) as ChainNodeRow | undefined;
  return row ? mapRow(row) : null;
}

export function getLatestChainNodes(caseId: string): ChainNode[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      'SELECT cn1.* FROM chain_nodes cn1 WHERE cn1.case_id = ? AND cn1.sequence = (SELECT MAX(sequence) FROM chain_nodes cn2 WHERE cn2.case_id = cn1.case_id AND cn2.branch_id = cn1.branch_id)',
    )
    .all(caseId) as ChainNodeRow[];
  return rows.map(mapRow);
}

export interface CreateChainNodeInput {
  evidenceId: string | null;
  caseId: string;
  nodeType: 'evidence' | 'cross_examination' | 'merge' | 'verification';
  signedBy: string;
  privateKeyPem: string;
  data?: Record<string, any>;
  branchId?: string;
}

export function createChainNode(input: CreateChainNodeInput): ChainNode {
  const db = getDatabase();
  const id = generateId();
  const latestNodes = getLatestChainNodes(input.caseId);
  const previousHashes = latestNodes.map((n) => n.nodeHash);
  const timestamp = new Date().toISOString();
  let evidenceSha256 = '';
  if (input.evidenceId) {
    const evidence = getEvidenceById(input.evidenceId);
    if (evidence) {
      evidenceSha256 = evidence.sha256;
    }
  }
  const nodeHashContent = `${previousHashes.join(',')}:${evidenceSha256}:${timestamp}:${input.signedBy}`;
  const nodeHash = sha256(nodeHashContent);
  const signature = signData(input.privateKeyPem, nodeHash);
  const branchId = input.branchId || `branch-${input.caseId.slice(0, 8)}-${generateId().slice(0, 8)}`;
  const maxSeqRow = db
    .prepare('SELECT MAX(sequence) as max_seq FROM chain_nodes WHERE case_id = ? AND branch_id = ?')
    .get(input.caseId, branchId) as { max_seq: number | null } | undefined;
  const sequence = (maxSeqRow?.max_seq || 0) + 1;
  db.prepare(
    'INSERT INTO chain_nodes (id, evidence_id, case_id, node_type, previous_hashes_json, node_hash, timestamp, signed_by, signature, branch_id, sequence, node_data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.evidenceId,
    input.caseId,
    input.nodeType,
    JSON.stringify(previousHashes),
    nodeHash,
    timestamp,
    input.signedBy,
    signature,
    branchId,
    sequence,
    input.data ? JSON.stringify(input.data) : null,
  );
  return getChainNodeById(id)!;
}

export interface ChainDag {
  nodes: Array<{
    id: string;
    label: string;
    nodeHash: string;
    nodeType: string;
    timestamp: string;
    sequence: number;
    branchId: string;
  }>;
  edges: Array<{ from: string; to: string }>;
}

export function getChainDag(caseId: string): ChainDag {
  const nodes = getChainNodesByCaseId(caseId);
  const dagNodes = nodes.map((n) => ({
    id: n.id,
    label: `#${n.sequence} ${n.nodeType}`,
    nodeHash: n.nodeHash,
    nodeType: n.nodeType,
    timestamp: n.timestamp,
    sequence: n.sequence,
    branchId: n.branchId,
  }));
  const hashToId = new Map<string, string>();
  nodes.forEach((n) => hashToId.set(n.nodeHash, n.id));
  const edges: Array<{ from: string; to: string }> = [];
  nodes.forEach((n) => {
    n.previousHashes.forEach((prevHash) => {
      const fromId = hashToId.get(prevHash);
      if (fromId) {
        edges.push({ from: fromId, to: n.id });
      }
    });
  });
  return { nodes: dagNodes, edges };
}

export function mergeBranches(
  branchNodeIds: string[],
  signedBy: string,
  privateKeyPem: string,
  caseId: string,
): ChainNode {
  const db = getDatabase();
  const id = generateId();
  const nodes = branchNodeIds
    .map((nid) => getChainNodeById(nid))
    .filter((n): n is ChainNode => n !== null);
  const previousHashes = nodes.map((n) => n.nodeHash);
  const timestamp = new Date().toISOString();
  const nodeHashContent = `${previousHashes.join(',')}::${timestamp}:${signedBy}`;
  const nodeHash = sha256(nodeHashContent);
  const signature = signData(privateKeyPem, nodeHash);
  const branchId = `branch-merge-${generateId().slice(0, 8)}`;
  db.prepare(
    'INSERT INTO chain_nodes (id, evidence_id, case_id, node_type, previous_hashes_json, node_hash, timestamp, signed_by, signature, branch_id, sequence, node_data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    null,
    caseId,
    'merge',
    JSON.stringify(previousHashes),
    nodeHash,
    timestamp,
    signedBy,
    signature,
    branchId,
    1,
    JSON.stringify({ mergedBranches: branchNodeIds }),
  );
  return getChainNodeById(id)!;
}

export interface ChainVerificationResult {
  valid: boolean;
  invalidNodes: string[];
  errors: string[];
}

export function verifyChainIntegrity(caseId: string): ChainVerificationResult {
  const nodes = getChainNodesByCaseId(caseId);
  const invalidNodes: string[] = [];
  const errors: string[] = [];
  const hashToNode = new Map<string, ChainNode>();
  nodes.forEach((n) => hashToNode.set(n.nodeHash, n));
  for (const node of nodes) {
    const signer = getUserById(node.signedBy);
    if (!signer) {
      invalidNodes.push(node.id);
      errors.push(`节点 ${node.id}: 签名用户不存在`);
      continue;
    }
    if (!verifySignature(signer.publicKey, node.nodeHash, node.signature)) {
      invalidNodes.push(node.id);
      errors.push(`节点 ${node.id}: 签名验证失败`);
      continue;
    }
    for (const prevHash of node.previousHashes) {
      if (!hashToNode.has(prevHash)) {
        invalidNodes.push(node.id);
        errors.push(`节点 ${node.id}: 引用的前驱哈希 ${prevHash} 不存在`);
      }
    }
    let evidenceSha256 = '';
    if (node.evidenceId) {
      const evidence = getEvidenceById(node.evidenceId);
      if (evidence) {
        evidenceSha256 = evidence.sha256;
      }
    }
    const nodeHashContent = `${node.previousHashes.join(',')}:${evidenceSha256}:${node.timestamp}:${node.signedBy}`;
    const expectedHash = sha256(nodeHashContent);
    if (expectedHash !== node.nodeHash) {
      invalidNodes.push(node.id);
      errors.push(`节点 ${node.id}: 哈希值不匹配`);
    }
  }
  return {
    valid: invalidNodes.length === 0,
    invalidNodes,
    errors,
  };
}
