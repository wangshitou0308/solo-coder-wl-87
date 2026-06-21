# 司法取证链与电子证据保全系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 React + TypeScript"
        A1["登录认证模块"]
        A2["仪表盘模块"]
        A3["证据上传模块"]
        A4["证据链DAG可视化模块"]
        A5["质证管理模块"]
        A6["示证包生成模块"]
        A7["审计日志模块"]
        A8["巡检预警模块"]
        A9["验证工具模块"]
        A10["统计报告模块"]
    end
    subgraph "网关层 Express.js"
        B1["JWT认证中间件"]
        B2["RBAC权限中间件"]
        B3["请求审计中间件"]
        B4["文件上传中间件"]
        B5["CORS/限流中间件"]
    end
    subgraph "后端服务层 Node.js + Express"
        C1["用户与角色服务"]
        C2["证据管理服务"]
        C3["哈希与加密服务"]
        C4["证据链(DAG)服务"]
        C5["数字签名服务"]
        C6["质证服务"]
        C7["示证包服务"]
        C8["审计日志服务"]
        C9["巡检预警服务"]
        C10["统计报表服务"]
    end
    subgraph "数据层"
        D1["SQLite 关系数据库"]
        D2["文件存储（加密）"]
        D3["内存缓存（node-cache）"]
    end
    subgraph "安全与密码学工具"
        E1["SHA-256 哈希算法"]
        E2["AES-256 加密算法"]
        E3["RSA 数字签名"]
        E4["JWT Token"]
    end
    A1 --> B1
    A2 --> B2
    A3 --> B4
    A4 --> B2
    A5 --> B2
    A6 --> B2
    A7 --> B3
    A8 --> B2
    A9 --> B1
    A10 --> B2
    B1 --> C1
    B2 --> C2
    B3 --> C8
    B4 --> C2
    B5 --> C1
    C1 --> D1
    C2 --> D1
    C2 --> D2
    C3 --> E1
    C3 --> E2
    C4 --> D1
    C5 --> E3
    C6 --> D1
    C7 --> D2
    C7 --> D1
    C8 --> D1
    C9 --> D1
    C9 --> D3
    C10 --> D1
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5 + Vite@5
- **状态管理**：Zustand@4
- **路由管理**：React Router DOM@6
- **UI样式**：TailwindCSS@3
- **图标库**：Lucide React
- **图表可视化**：Recharts（数据图表）+ React Flow（DAG链图）
- **后端框架**：Express@4 + TypeScript@5
- **数据库**：SQLite（better-sqlite3驱动）
- **文件上传**：Multer
- **密码学**：Node.js crypto模块（SHA-256、AES-256-CBC、RSA-SHA256签名）
- **认证**：JSON Web Token (jsonwebtoken)
- **定时任务**：node-cron
- **缓存**：node-cache
- **数据模拟**：系统启动时自动初始化Mock数据

## 3. 路由定义

### 前端路由

| 路由路径 | 页面组件 | 权限要求 | 用途 |
|----------|---------|---------|------|
| /login | LoginPage | 公开 | 多角色登录认证 |
| /dashboard | DashboardPage | 所有登录用户 | 系统概览与快捷入口 |
| /evidence/upload | EvidenceUploadPage | 取证员、证据管理员 | 批量证据上传 |
| /evidence/list | EvidenceListPage | 所有登录用户（按权限过滤） | 证据列表与管理 |
| /evidence/chain/:caseId | ChainVisualizationPage | 所有登录用户 | DAG证据链可视化 |
| /cross-examination | CrossExaminationPage | 律师、法官 | 质证管理 |
| /exhibit-package | ExhibitPackagePage | 律师、法官 | 法庭示证包生成 |
| /audit-logs | AuditLogsPage | 审计员、系统管理员 | 全量审计日志 |
| /inspection | InspectionPage | 审计员、证据管理员 | 链巡检与预警管理 |
| /verify | VerifyToolPage | 公开 | 前端验证工具 |
| /reports | ReportsPage | 法官、审计员、管理员 | 统计报告 |

### 后端API路由

| HTTP方法 | 路由路径 | 用途 | 权限 |
|----------|---------|------|------|
| POST | /api/auth/login | 用户登录 | 公开 |
| POST | /api/auth/logout | 用户登出 | 登录 |
| GET | /api/auth/me | 获取当前用户信息 | 登录 |
| GET | /api/users | 用户列表 | 管理员 |
| POST | /api/users | 创建用户 | 管理员 |
| PUT | /api/users/:id | 更新用户 | 管理员 |
| DELETE | /api/users/:id | 删除用户 | 管理员 |
| GET | /api/cases | 案件列表 | 登录 |
| POST | /api/cases | 创建案件 | 取证员、管理员 |
| GET | /api/evidence | 证据列表（可按案件过滤） | 登录 |
| POST | /api/evidence/upload | 批量上传证据 | 取证员、证据管理员 |
| GET | /api/evidence/:id | 证据详情 | 登录（按权限过滤） |
| GET | /api/evidence/:id/download | 下载证据原件 | 登录（按权限过滤） |
| PUT | /api/evidence/:id/lock | 锁定/解锁证据 | 证据管理员 |
| GET | /api/chain/:caseId | 获取案件证据链DAG数据 | 登录 |
| POST | /api/chain/merge | 合并链分支 | 证据管理员 |
| POST | /api/cross-examinations | 提交质证 | 律师 |
| GET | /api/cross-examinations | 质证列表 | 律师、法官 |
| PUT | /api/cross-examinations/:id/review | 审查质证 | 法官 |
| POST | /api/exhibit-packages | 生成示证包 | 律师、法官 |
| GET | /api/exhibit-packages/:id/download | 下载示证包 | 律师、法官 |
| GET | /api/audit-logs | 审计日志列表 | 审计员、管理员 |
| POST | /api/inspection/run | 手动触发巡检 | 审计员 |
| GET | /api/inspection/history | 巡检历史 | 审计员、证据管理员 |
| GET | /api/alerts | 预警列表 | 审计员、证据管理员 |
| PUT | /api/alerts/:id/handle | 处理预警 | 审计员 |
| POST | /api/verify/hash | 验证文件哈希 | 公开 |
| POST | /api/verify/chain | 验证证据链完整性 | 公开 |
| POST | /api/verify/exhibit-package | 验证示证包 | 公开 |
| GET | /api/reports/case/:caseId | 案件保全报告 | 法官、审计员 |
| GET | /api/reports/audit | 审计报表 | 审计员、管理员 |
| GET | /api/stats/dashboard | 仪表盘统计数据 | 登录 |

## 4. API定义

### TypeScript类型定义

```typescript
// shared/types/index.ts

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
```

## 5. 服务器架构图

```mermaid
graph TD
    subgraph "中间件层"
        MW1["CORS中间件"]
        MW2["请求限流中间件"]
        MW3["JWT认证中间件"]
        MW4["RBAC权限校验中间件"]
        MW5["请求审计中间件"]
    end
    subgraph "控制器层 Controllers"
        CTRL1["AuthController"]
        CTRL2["UserController"]
        CTRL3["CaseController"]
        CTRL4["EvidenceController"]
        CTRL5["ChainController"]
        CTRL6["CrossExaminationController"]
        CTRL7["ExhibitPackageController"]
        CTRL8["AuditLogController"]
        CTRL9["InspectionController"]
        CTRL10["VerifyController"]
        CTRL11["ReportController"]
    end
    subgraph "服务层 Services"
        SVC1["AuthService"]
        SVC2["UserService"]
        SVC3["CaseService"]
        SVC4["EvidenceService"]
        SVC5["CryptoService"]
        SVC6["ChainService"]
        SVC7["CrossExaminationService"]
        SVC8["ExhibitPackageService"]
        SVC9["AuditLogService"]
        SVC10["InspectionService"]
        SVC11["AlertService"]
        SVC12["ReportService"]
    end
    subgraph "数据访问层 Repositories"
        REPO1["UserRepository"]
        REPO2["CaseRepository"]
        REPO3["EvidenceRepository"]
        REPO4["ChainNodeRepository"]
        REPO5["CrossExaminationRepository"]
        REPO6["AuditLogRepository"]
        REPO7["AlertRepository"]
        REPO8["InspectionRepository"]
        REPO9["ExhibitPackageRepository"]
    end
    subgraph "数据存储层"
        DB1["SQLite Database"]
        FS1["加密文件存储"]
    end
    subgraph "定时任务"
        CRON1["每小时链完整性巡检"]
    end
    MW1 --> MW2
    MW2 --> MW3
    MW3 --> MW4
    MW4 --> MW5
    MW5 --> CTRL1
    MW5 --> CTRL2
    MW5 --> CTRL3
    MW5 --> CTRL4
    MW5 --> CTRL5
    MW5 --> CTRL6
    MW5 --> CTRL7
    MW5 --> CTRL8
    MW5 --> CTRL9
    MW5 --> CTRL10
    MW5 --> CTRL11
    CTRL1 --> SVC1
    CTRL2 --> SVC2
    CTRL3 --> SVC3
    CTRL4 --> SVC4
    CTRL4 --> SVC5
    CTRL5 --> SVC6
    CTRL5 --> SVC5
    CTRL6 --> SVC7
    CTRL6 --> SVC5
    CTRL7 --> SVC8
    CTRL8 --> SVC9
    CTRL9 --> SVC10
    CTRL9 --> SVC11
    CTRL10 --> SVC5
    CTRL10 --> SVC6
    CTRL11 --> SVC12
    SVC1 --> REPO1
    SVC2 --> REPO1
    SVC3 --> REPO2
    SVC4 --> REPO3
    SVC4 --> FS1
    SVC6 --> REPO4
    SVC7 --> REPO5
    SVC7 --> REPO4
    SVC8 --> REPO9
    SVC8 --> FS1
    SVC9 --> REPO6
    SVC10 --> REPO8
    SVC10 --> REPO4
    SVC10 --> SVC11
    SVC11 --> REPO7
    SVC11 --> REPO3
    SVC12 --> REPO2
    SVC12 --> REPO3
    SVC12 --> REPO6
    REPO1 --> DB1
    REPO2 --> DB1
    REPO3 --> DB1
    REPO4 --> DB1
    REPO5 --> DB1
    REPO6 --> DB1
    REPO7 --> DB1
    REPO8 --> DB1
    REPO9 --> DB1
    CRON1 --> SVC10
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    USERS ||--o{ CASES : creates
    USERS ||--o{ EVIDENCE : uploads
    USERS ||--o{ CHAIN_NODES : signs
    USERS ||--o{ CROSS_EXAMINATIONS : submits
    USERS ||--o{ CROSS_EXAMINATIONS : reviews
    USERS ||--o{ AUDIT_LOGS : produces
    USERS ||--o{ EXHIBIT_PACKAGES : generates
    USERS ||--o{ ALERTS : handles
    CASES ||--o{ EVIDENCE : contains
    CASES ||--o{ CHAIN_NODES : contains
    CASES ||--o{ EXHIBIT_PACKAGES : references
    CASES ||--o{ ALERTS : references
    EVIDENCE ||--o{ CHAIN_NODES : anchors
    EVIDENCE ||--o{ CROSS_EXAMINATIONS : targets
    EVIDENCE ||--o{ ALERTS : references
    CHAIN_NODES ||--o{ CHAIN_NODES : "previous hashes"
    CHAIN_NODES ||--o{ CROSS_EXAMINATIONS : references
    CHAIN_NODES ||--o{ ALERTS : references
    EXHIBIT_PACKAGES }o--o{ EVIDENCE : includes

    USERS {
        string id PK
        string username UK
        string password_hash
        string real_name
        string role
        string public_key
        string private_key_encrypted
        datetime created_at
        datetime last_login_at
        string status
    }

    CASES {
        string id PK
        string case_number UK
        string case_name
        text description
        string created_by FK
        datetime created_at
        string status
    }

    EVIDENCE {
        string id PK
        string case_id FK
        string file_name
        integer file_size
        string file_type
        string mime_type
        string sha256 UK
        string encrypted_path
        string encryption_key
        datetime collection_time
        string collection_location
        text description
        string uploaded_by FK
        datetime uploaded_at
        string status
        text metadata_json
    }

    CHAIN_NODES {
        string id PK
        string evidence_id FK
        string case_id FK
        string node_type
        text previous_hashes_json
        string node_hash UK
        datetime timestamp
        string signed_by FK
        text signature
        string branch_id
        integer sequence
        text node_data_json
    }

    CROSS_EXAMINATIONS {
        string id PK
        string evidence_id FK
        string chain_node_id FK
        string submitted_by FK
        datetime submitted_at
        text content
        text attachments_json
        text signature
        string reviewed_by FK
        datetime reviewed_at
        string review_result
        text review_comment
    }

    AUDIT_LOGS {
        string id PK
        string user_id FK
        string username
        string role
        string action
        string resource_type
        string resource_id
        string ip_address
        string user_agent
        text request_params_json
        integer response_status
        datetime timestamp
        text signature
    }

    ALERTS {
        string id PK
        string alert_type
        string severity
        string case_id FK
        string evidence_id FK
        string chain_node_id FK
        text description
        datetime detected_at
        string handled_by FK
        datetime handled_at
        text handle_result
        string status
    }

    INSPECTION_RECORDS {
        string id PK
        datetime started_at
        datetime finished_at
        string triggered_by
        integer total_nodes
        integer valid_nodes
        integer invalid_nodes
        integer alerts_generated
        string result
    }

    EXHIBIT_PACKAGES {
        string id PK
        string case_id FK
        string generated_by FK
        datetime generated_at
        text evidence_ids_json
        boolean include_original_files
        boolean include_chain_diagram
        boolean include_cross_examinations
        boolean include_audit_trail
        string package_hash
        text signature
        string file_path
        integer file_size
    }
```

### 6.2 DDL语句

```sql
-- USERS 表
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    real_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','investigator','evidence_manager','lawyer','judge','auditor')),
    public_key TEXT NOT NULL,
    private_key_encrypted TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at DATETIME,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','disabled'))
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- CASES 表
CREATE TABLE cases (
    id TEXT PRIMARY KEY,
    case_number TEXT NOT NULL UNIQUE,
    case_name TEXT NOT NULL,
    description TEXT,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','closed'))
);

CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_created_by ON cases(created_by);

-- EVIDENCE 表
CREATE TABLE evidence (
    id TEXT PRIMARY KEY,
    case_id TEXT NOT NULL REFERENCES cases(id),
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    file_type TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    sha256 TEXT NOT NULL UNIQUE,
    encrypted_path TEXT NOT NULL,
    encryption_key TEXT NOT NULL,
    collection_time DATETIME NOT NULL,
    collection_location TEXT,
    description TEXT,
    uploaded_by TEXT NOT NULL REFERENCES users(id),
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','locked','compromised')),
    metadata_json TEXT
);

CREATE INDEX idx_evidence_case_id ON evidence(case_id);
CREATE INDEX idx_evidence_sha256 ON evidence(sha256);
CREATE INDEX idx_evidence_status ON evidence(status);
CREATE INDEX idx_evidence_uploaded_by ON evidence(uploaded_by);

-- CHAIN_NODES 表
CREATE TABLE chain_nodes (
    id TEXT PRIMARY KEY,
    evidence_id TEXT REFERENCES evidence(id),
    case_id TEXT NOT NULL REFERENCES cases(id),
    node_type TEXT NOT NULL CHECK(node_type IN ('evidence','cross_examination','merge','verification')),
    previous_hashes_json TEXT NOT NULL,
    node_hash TEXT NOT NULL UNIQUE,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    signed_by TEXT NOT NULL REFERENCES users(id),
    signature TEXT NOT NULL,
    branch_id TEXT NOT NULL,
    sequence INTEGER NOT NULL,
    node_data_json TEXT
);

CREATE INDEX idx_chain_nodes_case_id ON chain_nodes(case_id);
CREATE INDEX idx_chain_nodes_evidence_id ON chain_nodes(evidence_id);
CREATE INDEX idx_chain_nodes_branch ON chain_nodes(branch_id, sequence);
CREATE INDEX idx_chain_nodes_node_hash ON chain_nodes(node_hash);

-- CROSS_EXAMINATIONS 表
CREATE TABLE cross_examinations (
    id TEXT PRIMARY KEY,
    evidence_id TEXT NOT NULL REFERENCES evidence(id),
    chain_node_id TEXT NOT NULL REFERENCES chain_nodes(id),
    submitted_by TEXT NOT NULL REFERENCES users(id),
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    content TEXT NOT NULL,
    attachments_json TEXT,
    signature TEXT NOT NULL,
    reviewed_by TEXT REFERENCES users(id),
    reviewed_at DATETIME,
    review_result TEXT NOT NULL DEFAULT 'pending' CHECK(review_result IN ('pending','accepted','rejected')),
    review_comment TEXT
);

CREATE INDEX idx_ce_evidence_id ON cross_examinations(evidence_id);
CREATE INDEX idx_ce_submitted_by ON cross_examinations(submitted_by);
CREATE INDEX idx_ce_review_result ON cross_examinations(review_result);

-- AUDIT_LOGS 表
CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    username TEXT NOT NULL,
    role TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT,
    resource_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    request_params_json TEXT,
    response_status INTEGER NOT NULL,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    signature TEXT NOT NULL
);

CREATE INDEX idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_role ON audit_logs(role);

-- ALERTS 表
CREATE TABLE alerts (
    id TEXT PRIMARY KEY,
    alert_type TEXT NOT NULL CHECK(alert_type IN ('chain_break','hash_mismatch','signature_invalid','unauthorized_access')),
    severity TEXT NOT NULL CHECK(severity IN ('critical','high','medium','low')),
    case_id TEXT REFERENCES cases(id),
    evidence_id TEXT REFERENCES evidence(id),
    chain_node_id TEXT REFERENCES chain_nodes(id),
    description TEXT NOT NULL,
    detected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    handled_by TEXT REFERENCES users(id),
    handled_at DATETIME,
    handle_result TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','handled','dismissed'))
);

CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_severity ON alerts(severity);
CREATE INDEX idx_alerts_detected_at ON alerts(detected_at);

-- INSPECTION_RECORDS 表
CREATE TABLE inspection_records (
    id TEXT PRIMARY KEY,
    started_at DATETIME NOT NULL,
    finished_at DATETIME NOT NULL,
    triggered_by TEXT NOT NULL CHECK(triggered_by IN ('scheduled','manual')),
    total_nodes INTEGER NOT NULL DEFAULT 0,
    valid_nodes INTEGER NOT NULL DEFAULT 0,
    invalid_nodes INTEGER NOT NULL DEFAULT 0,
    alerts_generated INTEGER NOT NULL DEFAULT 0,
    result TEXT NOT NULL CHECK(result IN ('passed','failed'))
);

CREATE INDEX idx_inspection_started_at ON inspection_records(started_at);

-- EXHIBIT_PACKAGES 表
CREATE TABLE exhibit_packages (
    id TEXT PRIMARY KEY,
    case_id TEXT NOT NULL REFERENCES cases(id),
    generated_by TEXT NOT NULL REFERENCES users(id),
    generated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    evidence_ids_json TEXT NOT NULL,
    include_original_files BOOLEAN NOT NULL DEFAULT 1,
    include_chain_diagram BOOLEAN NOT NULL DEFAULT 1,
    include_cross_examinations BOOLEAN NOT NULL DEFAULT 1,
    include_audit_trail BOOLEAN NOT NULL DEFAULT 1,
    package_hash TEXT NOT NULL,
    signature TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL
);

CREATE INDEX idx_ep_case_id ON exhibit_packages(case_id);
CREATE INDEX idx_ep_generated_by ON exhibit_packages(generated_by);
```
