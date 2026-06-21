import initSqlJs, { Database as SqlJsDatabase, SqlJsStatic } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DB_PATH = path.resolve(__dirname, '..', '..', 'data', 'evidence.db');

interface Statement {
  bind(...params: any[]): Statement;
  get(...params: any[]): any;
  all(...params: any[]): any[];
  run(...params: any[]): { changes: number; lastInsertRowid: number | bigint };
}

interface DatabaseCompat {
  prepare(sql: string): Statement;
  exec(sql: string): void;
  pragma(_directive: string): void;
  transaction<T>(fn: () => T): () => T;
  close(): void;
  export(): Uint8Array;
}

const DDL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)`,
  `CREATE INDEX IF NOT EXISTS idx_users_status ON users(status)`,
  `CREATE TABLE IF NOT EXISTS cases (
    id TEXT PRIMARY KEY,
    case_number TEXT NOT NULL UNIQUE,
    case_name TEXT NOT NULL,
    description TEXT,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','closed'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_cases_status ON cases(status)`,
  `CREATE INDEX IF NOT EXISTS idx_cases_created_by ON cases(created_by)`,
  `CREATE TABLE IF NOT EXISTS evidence (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_evidence_case_id ON evidence(case_id)`,
  `CREATE INDEX IF NOT EXISTS idx_evidence_sha256 ON evidence(sha256)`,
  `CREATE INDEX IF NOT EXISTS idx_evidence_status ON evidence(status)`,
  `CREATE INDEX IF NOT EXISTS idx_evidence_uploaded_by ON evidence(uploaded_by)`,
  `CREATE TABLE IF NOT EXISTS chain_nodes (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_chain_nodes_case_id ON chain_nodes(case_id)`,
  `CREATE INDEX IF NOT EXISTS idx_chain_nodes_evidence_id ON chain_nodes(evidence_id)`,
  `CREATE INDEX IF NOT EXISTS idx_chain_nodes_branch ON chain_nodes(branch_id, sequence)`,
  `CREATE INDEX IF NOT EXISTS idx_chain_nodes_node_hash ON chain_nodes(node_hash)`,
  `CREATE TABLE IF NOT EXISTS cross_examinations (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_ce_evidence_id ON cross_examinations(evidence_id)`,
  `CREATE INDEX IF NOT EXISTS idx_ce_submitted_by ON cross_examinations(submitted_by)`,
  `CREATE INDEX IF NOT EXISTS idx_ce_review_result ON cross_examinations(review_result)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audit_user_id ON audit_logs(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_role ON audit_logs(role)`,
  `CREATE TABLE IF NOT EXISTS alerts (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status)`,
  `CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity)`,
  `CREATE INDEX IF NOT EXISTS idx_alerts_detected_at ON alerts(detected_at)`,
  `CREATE TABLE IF NOT EXISTS inspection_records (
    id TEXT PRIMARY KEY,
    started_at DATETIME NOT NULL,
    finished_at DATETIME NOT NULL,
    triggered_by TEXT NOT NULL CHECK(triggered_by IN ('scheduled','manual')),
    total_nodes INTEGER NOT NULL DEFAULT 0,
    valid_nodes INTEGER NOT NULL DEFAULT 0,
    invalid_nodes INTEGER NOT NULL DEFAULT 0,
    alerts_generated INTEGER NOT NULL DEFAULT 0,
    result TEXT NOT NULL CHECK(result IN ('passed','failed'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_inspection_started_at ON inspection_records(started_at)`,
  `CREATE TABLE IF NOT EXISTS exhibit_packages (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_ep_case_id ON exhibit_packages(case_id)`,
  `CREATE INDEX IF NOT EXISTS idx_ep_generated_by ON exhibit_packages(generated_by)`,
];

let sqlJsInstance: SqlJsStatic | null = null;
let dbInstance: DatabaseCompat | null = null;
let nativeDb: SqlJsDatabase | null = null;
let dirty = false;

function createCompat(db: SqlJsDatabase): DatabaseCompat {
  function createStatement(sql: string): Statement {
    return {
      bind(...params: any[]): Statement {
        return createStatement(sql);
      },
      run(...params: any[]): { changes: number; lastInsertRowid: number | bigint } {
        const stmt = db.prepare(sql);
        try {
          stmt.bind(params.map((p) => (p === undefined ? null : p)) as any);
          stmt.step();
        } finally {
          stmt.free();
        }
        dirty = true;
        return { changes: db.getRowsModified(), lastInsertRowid: 0 };
      },
      get(...params: any[]): any {
        const stmt = db.prepare(sql);
        try {
          stmt.bind(params.map((p) => (p === undefined ? null : p)) as any);
          if (stmt.step()) {
            const row = stmt.getAsObject();
            return row;
          }
          return undefined;
        } finally {
          stmt.free();
        }
      },
      all(...params: any[]): any[] {
        const stmt = db.prepare(sql);
        const results: any[] = [];
        try {
          stmt.bind(params.map((p) => (p === undefined ? null : p)) as any);
          while (stmt.step()) {
            results.push(stmt.getAsObject());
          }
          return results;
        } finally {
          stmt.free();
        }
      },
    };
  }

  return {
    prepare(sql: string): Statement {
      return createStatement(sql);
    },
    exec(sql: string): void {
      db.run(sql);
      dirty = true;
    },
    pragma(_directive: string): void {},
    transaction<T>(fn: () => T): () => T {
      return function wrapped(): T {
        db.run('BEGIN');
        try {
          const result = fn();
          db.run('COMMIT');
          dirty = true;
          return result;
        } catch (err) {
          db.run('ROLLBACK');
          throw err;
        }
      };
    },
    close(): void {
      db.close();
    },
    export(): Uint8Array {
      return db.export();
    },
  };
}

function persistToDisk() {
  if (nativeDb && dirty) {
    const data = nativeDb.export();
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, Buffer.from(data));
    dirty = false;
  }
}

setInterval(() => {
  persistToDisk();
}, 2000);

process.on('exit', () => persistToDisk());
process.on('SIGINT', () => {
  persistToDisk();
  process.exit();
});

export async function initDatabase(): Promise<DatabaseCompat> {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!sqlJsInstance) {
    sqlJsInstance = await initSqlJs();
  }

  let existingData: Uint8Array | undefined;
  if (fs.existsSync(DB_PATH)) {
    existingData = new Uint8Array(fs.readFileSync(DB_PATH));
  }

  nativeDb = existingData
    ? new sqlJsInstance.Database(existingData)
    : new sqlJsInstance.Database();

  dbInstance = createCompat(nativeDb);

  const transaction = dbInstance.transaction(() => {
    for (const ddl of DDL_STATEMENTS) {
      dbInstance!.exec(ddl);
    }
  });
  transaction();
  dirty = true;
  persistToDisk();

  return dbInstance;
}

export function getDatabase(): DatabaseCompat {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

export function closeDatabase(): void {
  persistToDisk();
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    nativeDb = null;
  }
}

export default getDatabase;
