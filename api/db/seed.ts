import crypto from 'crypto';
import { initDatabase, closeDatabase, DB_PATH, getDatabase } from './index.js';
import type { UserRole, EvidenceType, EvidenceStatus } from '../../shared/types/index.js';
import fs from 'fs';
import path from 'path';

function generateId(): string {
  return crypto.randomUUID();
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 32);
  return `${salt}:${derivedKey.toString('hex')}`;
}

function generateRSAKeyPair(): { publicKey: string; privateKeyEncrypted: string } {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const encryptionKey = crypto.scryptSync('seed-encryption-key', 'seed-salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', encryptionKey, iv);
  let encrypted = cipher.update(privateKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const privateKeyEncrypted = `${iv.toString('hex')}:${encrypted}`;
  return { publicKey, privateKeyEncrypted };
}

function sha256(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function signData(data: string, privateKeyPem: string): string {
  const sign = crypto.createSign('SHA256');
  sign.update(data);
  sign.end();
  const privateKeyObj = crypto.createPrivateKey({
    key: privateKeyPem,
    format: 'pem',
    type: 'pkcs8',
  });
  return sign.sign(privateKeyObj, 'hex');
}

function decryptPrivateKey(privateKeyEncrypted: string): string {
  const encryptionKey = crypto.scryptSync('seed-encryption-key', 'seed-salt', 32);
  const [ivHex, encryptedHex] = privateKeyEncrypted.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', encryptionKey, iv);
  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

const PASSWORD = '123456';

interface UserSeedData {
  id: string;
  username: string;
  passwordHash: string;
  realName: string;
  role: UserRole;
  publicKey: string;
  privateKeyEncrypted: string;
  privateKey: string;
  createdAt: string;
  lastLoginAt: string | null;
  status: 'active' | 'disabled';
}

function createUsers(): UserSeedData[] {
  const userDefs: Array<{ username: string; realName: string; role: UserRole }> = [
    { username: 'admin', realName: '系统管理员', role: 'admin' },
    { username: 'investigator', realName: '张取证', role: 'investigator' },
    { username: 'evidence_manager', realName: '李证管', role: 'evidence_manager' },
    { username: 'lawyer', realName: '王律师', role: 'lawyer' },
    { username: 'judge', realName: '赵法官', role: 'judge' },
    { username: 'auditor', realName: '孙审计', role: 'auditor' },
  ];

  return userDefs.map((def) => {
    const { publicKey, privateKeyEncrypted } = generateRSAKeyPair();
    const privateKey = decryptPrivateKey(privateKeyEncrypted);
    const now = new Date().toISOString();
    return {
      id: generateId(),
      username: def.username,
      passwordHash: hashPassword(PASSWORD),
      realName: def.realName,
      role: def.role,
      publicKey,
      privateKeyEncrypted,
      privateKey,
      createdAt: now,
      lastLoginAt: def.role === 'admin' ? now : null,
      status: 'active' as const,
    };
  });
}

interface CaseSeedData {
  id: string;
  caseNumber: string;
  caseName: string;
  description: string;
  createdBy: string;
  createdAt: string;
  status: 'active' | 'closed';
}

function createCases(users: UserSeedData[]): CaseSeedData[] {
  const admin = users.find((u) => u.role === 'admin')!;
  const investigator = users.find((u) => u.role === 'investigator')!;

  return [
    {
      id: generateId(),
      caseNumber: 'AJ-2024-001',
      caseName: '某科技公司数据泄露案',
      description: '涉及客户个人信息泄露的电子证据保全案件，包含服务器日志、数据库备份、邮件通讯记录等多种电子证据。',
      createdBy: investigator.id,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      id: generateId(),
      caseNumber: 'AJ-2024-002',
      caseName: '某合同纠纷电子证据案',
      description: '商业合同纠纷案件，涉及电子合同签署记录、聊天记录、转账凭证等电子证据的固定与保全。',
      createdBy: investigator.id,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    },
    {
      id: generateId(),
      caseNumber: 'AJ-2023-099',
      caseName: '某知识产权侵权案',
      description: '软件著作权侵权案件，已完成主要证据固定工作，处于待结案状态。',
      createdBy: admin.id,
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'closed',
    },
  ];
}

interface EvidenceSeedData {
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

function createEvidence(
  cases: CaseSeedData[],
  users: UserSeedData[],
): EvidenceSeedData[] {
  const investigator = users.find((u) => u.role === 'investigator')!;
  const evidenceManager = users.find((u) => u.role === 'evidence_manager')!;

  const evidenceList: EvidenceSeedData[] = [];

  const evidenceDefs: Array<{
    caseIndex: number;
    fileName: string;
    fileType: EvidenceType;
    mimeType: string;
    fileSize: number;
    description: string;
    collectionLocation: string;
    status: EvidenceStatus;
  }> = [
    { caseIndex: 0, fileName: 'server_access_202401.log', fileType: 'document', mimeType: 'text/plain', fileSize: 15728640, description: '服务器访问日志文件，记录异常访问时间段', collectionLocation: '192.168.1.100 Web服务器', status: 'locked' },
    { caseIndex: 0, fileName: 'customer_db_backup.sql', fileType: 'database', mimeType: 'application/sql', fileSize: 524288000, description: '客户数据库备份文件，包含泄露的用户数据', collectionLocation: '192.168.1.200 数据库服务器', status: 'locked' },
    { caseIndex: 0, fileName: 'email_thread_001.eml', fileType: 'email', mimeType: 'message/rfc822', fileSize: 204800, description: '内部邮件通讯记录，涉及数据转移讨论', collectionLocation: '员工邮箱导出', status: 'verified' },
    { caseIndex: 0, fileName: 'screenshot_terminal.png', fileType: 'image', mimeType: 'image/png', fileSize: 3145728, description: '非法操作终端截图证据', collectionLocation: '取证现场屏幕录制', status: 'verified' },
    { caseIndex: 0, fileName: 'surveillance_clip.mp4', fileType: 'video', mimeType: 'video/mp4', fileSize: 104857600, description: '机房监控录像片段', collectionLocation: '机房监控系统', status: 'pending' },
    { caseIndex: 0, fileName: 'interview_recording.wav', fileType: 'audio', mimeType: 'audio/wav', fileSize: 52428800, description: '相关人员询问录音', collectionLocation: '询问室录音系统', status: 'pending' },

    { caseIndex: 1, fileName: 'contract_signed.pdf', fileType: 'document', mimeType: 'application/pdf', fileSize: 2097152, description: '电子签署的合同原件', collectionLocation: '第三方电子签约平台导出', status: 'locked' },
    { caseIndex: 1, fileName: 'wechat_chat_export.html', fileType: 'document', mimeType: 'text/html', fileSize: 8388608, description: '微信聊天记录导出文件', collectionLocation: '当事人手机取证', status: 'verified' },
    { caseIndex: 1, fileName: 'bank_transfer.xlsx', fileType: 'document', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', fileSize: 524288, description: '银行转账流水记录', collectionLocation: '银行电子对账单', status: 'verified' },
    { caseIndex: 1, fileName: 'voice_call.mp3', fileType: 'audio', mimeType: 'audio/mpeg', fileSize: 10485760, description: '关键通话录音', collectionLocation: '通话录音系统', status: 'pending' },
    { caseIndex: 1, fileName: 'sms_export.csv', fileType: 'document', mimeType: 'text/csv', fileSize: 102400, description: '短信记录导出', collectionLocation: '当事人手机取证', status: 'pending' },

    { caseIndex: 2, fileName: 'source_code_comparison.zip', fileType: 'other', mimeType: 'application/zip', fileSize: 209715200, description: '源代码比对压缩包', collectionLocation: '双方源代码仓库', status: 'locked' },
    { caseIndex: 2, fileName: 'website_screenshot_full.png', fileType: 'image', mimeType: 'image/png', fileSize: 15728640, description: '侵权网站整页截图', collectionLocation: '网络取证', status: 'locked' },
    { caseIndex: 2, fileName: 'domain_whois.txt', fileType: 'document', mimeType: 'text/plain', fileSize: 10240, description: '域名WHOIS查询记录', collectionLocation: '公共WHOIS服务', status: 'verified' },
    { caseIndex: 2, fileName: 'copyright_registration.pdf', fileType: 'document', mimeType: 'application/pdf', fileSize: 1048576, description: '软件著作权登记证书', collectionLocation: '版权局电子档案', status: 'verified' },
  ];

  for (const def of evidenceDefs) {
    const caseItem = cases[def.caseIndex];
    const uploader = def.status === 'locked' ? evidenceManager : investigator;
    const baseContent = `${def.fileName}-${def.fileSize}-${Date.now()}-${Math.random()}`;
    evidenceList.push({
      id: generateId(),
      caseId: caseItem.id,
      fileName: def.fileName,
      fileSize: def.fileSize,
      fileType: def.fileType,
      mimeType: def.mimeType,
      sha256: sha256(baseContent),
      encryptedPath: `/data/encrypted/${caseItem.id}/${generateId()}.enc`,
      encryptionKey: crypto.randomBytes(32).toString('hex'),
      collectionTime: new Date(Date.now() - (def.caseIndex + 1) * 5 * 24 * 60 * 60 * 1000).toISOString(),
      collectionLocation: def.collectionLocation,
      description: def.description,
      uploadedBy: uploader.id,
      uploadedAt: new Date(Date.now() - (def.caseIndex + 1) * 4 * 24 * 60 * 60 * 1000).toISOString(),
      status: def.status,
      metadata: {
        originalName: def.fileName,
        uploadSource: 'web-ui',
        clientIp: '192.168.1.50',
      },
    });
  }

  return evidenceList;
}

interface ChainNodeSeedData {
  id: string;
  evidenceId: string | null;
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

function createChainNodes(
  cases: CaseSeedData[],
  evidences: EvidenceSeedData[],
  users: UserSeedData[],
): ChainNodeSeedData[] {
  const chainNodes: ChainNodeSeedData[] = [];
  const evidenceManager = users.find((u) => u.role === 'evidence_manager')!;
  const investigator = users.find((u) => u.role === 'investigator')!;

  for (const caseItem of cases) {
    const caseEvidences = evidences.filter((e) => e.caseId === caseItem.id);
    const branchId = `branch-${caseItem.id.slice(0, 8)}`;
    let previousHash: string | null = null;

    for (let i = 0; i < caseEvidences.length; i++) {
      const evidence = caseEvidences[i];
      const previousHashes = previousHash ? [previousHash] : [];
      const nodeContent = `${evidence.id}:${evidence.sha256}:${previousHashes.join(',')}:${i}`;
      const nodeHash = sha256(nodeContent);
      const signer = i < 2 ? evidenceManager : investigator;

      chainNodes.push({
        id: generateId(),
        evidenceId: evidence.id,
        caseId: caseItem.id,
        nodeType: 'evidence',
        previousHashes,
        nodeHash,
        timestamp: new Date(Date.now() - (caseEvidences.length - i) * 60 * 60 * 1000).toISOString(),
        signedBy: signer.id,
        signature: signData(nodeHash, signer.privateKey),
        branchId,
        sequence: i + 1,
        data: {
          evidenceFileName: evidence.fileName,
          evidenceType: evidence.fileType,
        },
      });

      previousHash = nodeHash;
    }

    if (caseEvidences.length > 0) {
      const lastEvidence = caseEvidences[caseEvidences.length - 1];
      const verifyContent = `verify:${caseItem.id}:${previousHash}`;
      const verifyHash = sha256(verifyContent);
      chainNodes.push({
        id: generateId(),
        evidenceId: lastEvidence.id,
        caseId: caseItem.id,
        nodeType: 'verification',
        previousHashes: previousHash ? [previousHash] : [],
        nodeHash: verifyHash,
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        signedBy: evidenceManager.id,
        signature: signData(verifyHash, evidenceManager.privateKey),
        branchId,
        sequence: caseEvidences.length + 1,
        data: {
          verificationMethod: 'hash_chain_validation',
          verifiedCount: caseEvidences.length,
        },
      });
    }
  }

  return chainNodes;
}

interface CrossExaminationSeedData {
  id: string;
  evidenceId: string;
  chainNodeId: string;
  submittedBy: string;
  submittedAt: string;
  content: string;
  attachments: Array<{ name: string; sha256: string }>;
  signature: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewResult: 'pending' | 'accepted' | 'rejected';
  reviewComment: string | null;
}

function createCrossExaminations(
  evidences: EvidenceSeedData[],
  chainNodes: ChainNodeSeedData[],
  users: UserSeedData[],
): CrossExaminationSeedData[] {
  const lawyer = users.find((u) => u.role === 'lawyer')!;
  const judge = users.find((u) => u.role === 'judge')!;

  const result: CrossExaminationSeedData[] = [];
  const activeCaseEvidences = evidences.slice(0, 3);

  const ceDefs = [
    {
      evidence: activeCaseEvidences[0],
      content: '对该服务器日志的完整性提出质疑，请求提供原始介质取证报告。日志记录时间段存在30分钟空白，需要补充说明。',
      attachments: [{ name: 'supplementary_report.pdf', sha256: sha256('attachment1') }],
      reviewResult: 'accepted' as const,
      reviewComment: '质证理由成立，已要求补充相关材料。',
    },
    {
      evidence: activeCaseEvidences[1],
      content: '数据库备份文件的哈希值已核验无误，但采集过程中的链 custody 记录需要进一步确认。',
      attachments: [],
      reviewResult: 'pending' as const,
      reviewComment: null,
    },
    {
      evidence: activeCaseEvidences[2],
      content: '邮件发件人身份需要进一步验证，请求提供邮件服务器SPF/DKIM验证记录。',
      attachments: [{ name: 'dns_check_report.txt', sha256: sha256('attachment2') }],
      reviewResult: 'rejected' as const,
      reviewComment: '邮件头部已包含有效DKIM签名，质证理由不充分。',
    },
  ];

  for (const def of ceDefs) {
    const chainNode = chainNodes.find((n) => n.evidenceId === def.evidence.id)!;
    const ceContent = `${def.evidence.id}:${def.content}:${Date.now()}`;
    const ceId = generateId();

    result.push({
      id: ceId,
      evidenceId: def.evidence.id,
      chainNodeId: chainNode.id,
      submittedBy: lawyer.id,
      submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      content: def.content,
      attachments: def.attachments,
      signature: signData(sha256(ceContent), lawyer.privateKey),
      reviewedBy: def.reviewResult === 'pending' ? null : judge.id,
      reviewedAt: def.reviewResult === 'pending' ? null : new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      reviewResult: def.reviewResult,
      reviewComment: def.reviewComment,
    });
  }

  return result;
}

interface AuditLogSeedData {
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

function createAuditLogs(
  users: UserSeedData[],
  cases: CaseSeedData[],
  evidences: EvidenceSeedData[],
): AuditLogSeedData[] {
  const auditManager = users.find((u) => u.role === 'auditor')!;
  const result: AuditLogSeedData[] = [];

  const logDefs = [
    { user: users[0], action: 'login', resourceType: 'auth', resourceId: null, status: 200, params: null },
    { user: users[1], action: 'create_case', resourceType: 'case', resourceId: cases[0].id, status: 201, params: { caseNumber: cases[0].caseNumber } },
    { user: users[1], action: 'create_case', resourceType: 'case', resourceId: cases[1].id, status: 201, params: { caseNumber: cases[1].caseNumber } },
    { user: users[1], action: 'upload_evidence', resourceType: 'evidence', resourceId: evidences[0].id, status: 201, params: { fileName: evidences[0].fileName } },
    { user: users[1], action: 'upload_evidence', resourceType: 'evidence', resourceId: evidences[1].id, status: 201, params: { fileName: evidences[1].fileName } },
    { user: users[2], action: 'lock_evidence', resourceType: 'evidence', resourceId: evidences[0].id, status: 200, params: { status: 'locked' } },
    { user: users[2], action: 'lock_evidence', resourceType: 'evidence', resourceId: evidences[1].id, status: 200, params: { status: 'locked' } },
    { user: users[3], action: 'submit_cross_examination', resourceType: 'cross_examination', resourceId: evidences[0].id, status: 201, params: null },
    { user: users[4], action: 'review_cross_examination', resourceType: 'cross_examination', resourceId: evidences[0].id, status: 200, params: { result: 'accepted' } },
    { user: auditManager, action: 'run_inspection', resourceType: 'inspection', resourceId: null, status: 200, params: { triggeredBy: 'manual' } },
    { user: auditManager, action: 'export_audit_logs', resourceType: 'audit_log', resourceId: null, status: 200, params: { format: 'csv' } },
    { user: users[0], action: 'create_user', resourceType: 'user', resourceId: users[1].id, status: 201, params: { username: users[1].username } },
    { user: users[3], action: 'generate_exhibit_package', resourceType: 'exhibit_package', resourceId: null, status: 201, params: { caseId: cases[0].id } },
    { user: users[2], action: 'view_evidence', resourceType: 'evidence', resourceId: evidences[2].id, status: 200, params: null },
    { user: users[4], action: 'close_case', resourceType: 'case', resourceId: cases[2].id, status: 200, params: { status: 'closed' } },
  ];

  for (let i = 0; i < logDefs.length; i++) {
    const def = logDefs[i];
    const logContent = `${def.user.id}:${def.action}:${def.resourceId || ''}:${Date.now() - i * 3600000}`;
    result.push({
      id: generateId(),
      userId: def.user.id,
      username: def.user.username,
      role: def.user.role,
      action: def.action,
      resourceType: def.resourceType,
      resourceId: def.resourceId,
      ipAddress: `192.168.1.${10 + i}`,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      requestParams: def.params,
      responseStatus: def.status,
      timestamp: new Date(Date.now() - i * 2 * 60 * 60 * 1000).toISOString(),
      signature: signData(sha256(logContent), def.user.privateKey),
    });
  }

  return result;
}

interface AlertSeedData {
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

function createAlerts(
  cases: CaseSeedData[],
  evidences: EvidenceSeedData[],
  chainNodes: ChainNodeSeedData[],
  users: UserSeedData[],
): AlertSeedData[] {
  const auditor = users.find((u) => u.role === 'auditor')!;
  const evidenceManager = users.find((u) => u.role === 'evidence_manager')!;

  return [
    {
      id: generateId(),
      alertType: 'unauthorized_access',
      severity: 'high',
      caseId: cases[0].id,
      evidenceId: null,
      chainNodeId: null,
      description: '检测到非授权IP地址尝试访问案件AJ-2024-001的证据列表，访问被拒绝。',
      detectedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      handledBy: auditor.id,
      handledAt: new Date(Date.now() - 46 * 60 * 60 * 1000).toISOString(),
      handleResult: '已记录该IP并加入监控列表，确认未造成数据泄露。',
      status: 'handled',
    },
    {
      id: generateId(),
      alertType: 'hash_mismatch',
      severity: 'critical',
      caseId: cases[1].id,
      evidenceId: evidences[3].id,
      chainNodeId: chainNodes.find((n) => n.evidenceId === evidences[3].id)?.id || null,
      description: '证据文件哈希校验失败，当前文件哈希与入库时记录不匹配，请立即核查！',
      detectedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      handledBy: evidenceManager.id,
      handledAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
      handleResult: '经查为测试环境误报，原文件哈希正常，已重新校验并确认证据完整。',
      status: 'handled',
    },
    {
      id: generateId(),
      alertType: 'signature_invalid',
      severity: 'medium',
      caseId: null,
      evidenceId: null,
      chainNodeId: null,
      description: '用户数字签名验证失败，可能是密钥过期或签名数据被篡改。',
      detectedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      handledBy: null,
      handledAt: null,
      handleResult: null,
      status: 'pending',
    },
    {
      id: generateId(),
      alertType: 'chain_break',
      severity: 'critical',
      caseId: cases[0].id,
      evidenceId: null,
      chainNodeId: chainNodes[2]?.id || null,
      description: '证据链完整性校验失败，节点之间哈希关联断裂，请立即排查！',
      detectedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      handledBy: null,
      handledAt: null,
      handleResult: null,
      status: 'pending',
    },
    {
      id: generateId(),
      alertType: 'unauthorized_access',
      severity: 'low',
      caseId: null,
      evidenceId: null,
      chainNodeId: null,
      description: '检测到连续5次登录失败尝试，用户名：unknown_user。',
      detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      handledBy: auditor.id,
      handledAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      handleResult: '该账户不存在，判定为自动化扫描尝试，已忽略。',
      status: 'dismissed',
    },
  ];
}

interface InspectionRecordSeedData {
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

function createInspectionRecords(chainNodes: ChainNodeSeedData[]): InspectionRecordSeedData[] {
  const total = chainNodes.length;
  return [
    {
      id: generateId(),
      startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      finishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString(),
      triggeredBy: 'scheduled',
      totalNodes: total,
      validNodes: total,
      invalidNodes: 0,
      alertsGenerated: 0,
      result: 'passed',
    },
    {
      id: generateId(),
      startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      finishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 4 * 60 * 1000).toISOString(),
      triggeredBy: 'scheduled',
      totalNodes: total,
      validNodes: total,
      invalidNodes: 0,
      alertsGenerated: 0,
      result: 'passed',
    },
    {
      id: generateId(),
      startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      finishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 6 * 60 * 1000).toISOString(),
      triggeredBy: 'manual',
      totalNodes: total,
      validNodes: total - 1,
      invalidNodes: 1,
      alertsGenerated: 2,
      result: 'failed',
    },
    {
      id: generateId(),
      startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      finishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString(),
      triggeredBy: 'scheduled',
      totalNodes: total,
      validNodes: total - 1,
      invalidNodes: 1,
      alertsGenerated: 1,
      result: 'failed',
    },
  ];
}

interface ExhibitPackageSeedData {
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

function createExhibitPackages(
  cases: CaseSeedData[],
  evidences: EvidenceSeedData[],
  users: UserSeedData[],
): ExhibitPackageSeedData[] {
  const lawyer = users.find((u) => u.role === 'lawyer')!;
  const judge = users.find((u) => u.role === 'judge')!;

  const case1Evidences = evidences.filter((e) => e.caseId === cases[0].id).map((e) => e.id);
  const case2Evidences = evidences.filter((e) => e.caseId === cases[1].id).map((e) => e.id);

  const pkg1Content = `pkg:${cases[0].id}:${case1Evidences.join(',')}:${Date.now()}`;
  const pkg1Hash = sha256(pkg1Content);

  const pkg2Content = `pkg:${cases[1].id}:${case2Evidences.slice(0, 3).join(',')}:${Date.now()}`;
  const pkg2Hash = sha256(pkg2Content);

  return [
    {
      id: generateId(),
      caseId: cases[0].id,
      generatedBy: lawyer.id,
      generatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      evidenceIds: case1Evidences,
      includeOriginalFiles: true,
      includeChainDiagram: true,
      includeCrossExaminations: true,
      includeAuditTrail: true,
      packageHash: pkg1Hash,
      signature: signData(pkg1Hash, lawyer.privateKey),
      filePath: `/data/packages/${cases[0].id}_exhibit_package.zip`,
      fileSize: 104857600,
    },
    {
      id: generateId(),
      caseId: cases[1].id,
      generatedBy: judge.id,
      generatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      evidenceIds: case2Evidences.slice(0, 3),
      includeOriginalFiles: false,
      includeChainDiagram: true,
      includeCrossExaminations: true,
      includeAuditTrail: false,
      packageHash: pkg2Hash,
      signature: signData(pkg2Hash, judge.privateKey),
      filePath: `/data/packages/${cases[1].id}_court_review.zip`,
      fileSize: 20971520,
    },
  ];
}

export interface SeedResult {
  users: UserSeedData[];
  cases: CaseSeedData[];
  evidences: EvidenceSeedData[];
  chainNodes: ChainNodeSeedData[];
  crossExaminations: CrossExaminationSeedData[];
  auditLogs: AuditLogSeedData[];
  alerts: AlertSeedData[];
  inspectionRecords: InspectionRecordSeedData[];
  exhibitPackages: ExhibitPackageSeedData[];
}

export async function runSeed(): Promise<SeedResult> {
  const dbDir = path.dirname(DB_PATH);
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    const walPath = `${DB_PATH}-wal`;
    const shmPath = `${DB_PATH}-shm`;
    if (fs.existsSync(walPath)) fs.unlinkSync(walPath);
    if (fs.existsSync(shmPath)) fs.unlinkSync(shmPath);
  }
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = await initDatabase();

  const users = createUsers();
  const cases = createCases(users);
  const evidences = createEvidence(cases, users);
  const chainNodes = createChainNodes(cases, evidences, users);
  const crossExaminations = createCrossExaminations(evidences, chainNodes, users);
  const auditLogs = createAuditLogs(users, cases, evidences);
  const alerts = createAlerts(cases, evidences, chainNodes, users);
  const inspectionRecords = createInspectionRecords(chainNodes);
  const exhibitPackages = createExhibitPackages(cases, evidences, users);

  const insertUser = db.prepare(
    'INSERT INTO users (id, username, password_hash, real_name, role, public_key, private_key_encrypted, created_at, last_login_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertCase = db.prepare(
    'INSERT INTO cases (id, case_number, case_name, description, created_by, created_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  const insertEvidence = db.prepare(
    'INSERT INTO evidence (id, case_id, file_name, file_size, file_type, mime_type, sha256, encrypted_path, encryption_key, collection_time, collection_location, description, uploaded_by, uploaded_at, status, metadata_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertChainNode = db.prepare(
    'INSERT INTO chain_nodes (id, evidence_id, case_id, node_type, previous_hashes_json, node_hash, timestamp, signed_by, signature, branch_id, sequence, node_data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertCrossExamination = db.prepare(
    'INSERT INTO cross_examinations (id, evidence_id, chain_node_id, submitted_by, submitted_at, content, attachments_json, signature, reviewed_by, reviewed_at, review_result, review_comment) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertAuditLog = db.prepare(
    'INSERT INTO audit_logs (id, user_id, username, role, action, resource_type, resource_id, ip_address, user_agent, request_params_json, response_status, timestamp, signature) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertAlert = db.prepare(
    'INSERT INTO alerts (id, alert_type, severity, case_id, evidence_id, chain_node_id, description, detected_at, handled_by, handled_at, handle_result, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertInspectionRecord = db.prepare(
    'INSERT INTO inspection_records (id, started_at, finished_at, triggered_by, total_nodes, valid_nodes, invalid_nodes, alerts_generated, result) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertExhibitPackage = db.prepare(
    'INSERT INTO exhibit_packages (id, case_id, generated_by, generated_at, evidence_ids_json, include_original_files, include_chain_diagram, include_cross_examinations, include_audit_trail, package_hash, signature, file_path, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );

  const insertAll = db.transaction(() => {
    for (const u of users) {
      insertUser.run(u.id, u.username, u.passwordHash, u.realName, u.role, u.publicKey, u.privateKeyEncrypted, u.createdAt, u.lastLoginAt, u.status);
    }
    for (const c of cases) {
      insertCase.run(c.id, c.caseNumber, c.caseName, c.description, c.createdBy, c.createdAt, c.status);
    }
    for (const e of evidences) {
      insertEvidence.run(e.id, e.caseId, e.fileName, e.fileSize, e.fileType, e.mimeType, e.sha256, e.encryptedPath, e.encryptionKey, e.collectionTime, e.collectionLocation, e.description, e.uploadedBy, e.uploadedAt, e.status, JSON.stringify(e.metadata));
    }
    for (const cn of chainNodes) {
      insertChainNode.run(cn.id, cn.evidenceId, cn.caseId, cn.nodeType, JSON.stringify(cn.previousHashes), cn.nodeHash, cn.timestamp, cn.signedBy, cn.signature, cn.branchId, cn.sequence, JSON.stringify(cn.data));
    }
    for (const ce of crossExaminations) {
      insertCrossExamination.run(ce.id, ce.evidenceId, ce.chainNodeId, ce.submittedBy, ce.submittedAt, ce.content, JSON.stringify(ce.attachments), ce.signature, ce.reviewedBy, ce.reviewedAt, ce.reviewResult, ce.reviewComment);
    }
    for (const al of auditLogs) {
      insertAuditLog.run(al.id, al.userId, al.username, al.role, al.action, al.resourceType, al.resourceId, al.ipAddress, al.userAgent, al.requestParams ? JSON.stringify(al.requestParams) : null, al.responseStatus, al.timestamp, al.signature);
    }
    for (const a of alerts) {
      insertAlert.run(a.id, a.alertType, a.severity, a.caseId, a.evidenceId, a.chainNodeId, a.description, a.detectedAt, a.handledBy, a.handledAt, a.handleResult, a.status);
    }
    for (const ir of inspectionRecords) {
      insertInspectionRecord.run(ir.id, ir.startedAt, ir.finishedAt, ir.triggeredBy, ir.totalNodes, ir.validNodes, ir.invalidNodes, ir.alertsGenerated, ir.result);
    }
    for (const ep of exhibitPackages) {
      insertExhibitPackage.run(ep.id, ep.caseId, ep.generatedBy, ep.generatedAt, JSON.stringify(ep.evidenceIds), ep.includeOriginalFiles ? 1 : 0, ep.includeChainDiagram ? 1 : 0, ep.includeCrossExaminations ? 1 : 0, ep.includeAuditTrail ? 1 : 0, ep.packageHash, ep.signature, ep.filePath, ep.fileSize);
    }
  });

  insertAll();
  closeDatabase();

  return {
    users,
    cases,
    evidences,
    chainNodes,
    crossExaminations,
    auditLogs,
    alerts,
    inspectionRecords,
    exhibitPackages,
  };
}

export const CREATED_FILES = [
  'shared/types/index.ts',
  'api/db/index.ts',
  'api/db/seed.ts',
];

async function main() {
  console.log('Starting database seed...');
  const result = await runSeed();
  console.log(`Seed completed successfully!`);
  console.log(`  Users: ${result.users.length}`);
  console.log(`  Cases: ${result.cases.length}`);
  console.log(`  Evidence: ${result.evidences.length}`);
  console.log(`  Chain Nodes: ${result.chainNodes.length}`);
  console.log(`  Cross Examinations: ${result.crossExaminations.length}`);
  console.log(`  Audit Logs: ${result.auditLogs.length}`);
  console.log(`  Alerts: ${result.alerts.length}`);
  console.log(`  Inspection Records: ${result.inspectionRecords.length}`);
  console.log(`  Exhibit Packages: ${result.exhibitPackages.length}`);
  console.log(`\nDatabase location: ${DB_PATH}`);
  console.log('\nAll test accounts have password: 123456');
}

if (process.argv[1] && process.argv[1].includes('seed')) {
  main().catch(console.error);
}

export default runSeed;
