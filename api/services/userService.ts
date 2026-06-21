import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { User, UserRole, UserWithSecrets } from '../../shared/types/index.js';
import { hashPassword, verifyPassword } from './cryptoService.js';

interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  real_name: string;
  role: UserRole;
  public_key: string;
  private_key_encrypted: string;
  created_at: string;
  last_login_at: string | null;
  status: 'active' | 'disabled';
}

function mapRow(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    realName: row.real_name,
    role: row.role,
    publicKey: row.public_key,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
    status: row.status,
  };
}

function mapRowWithSecrets(row: UserRow): UserWithSecrets {
  return {
    ...mapRow(row),
    passwordHash: row.password_hash,
    privateKeyEncrypted: row.private_key_encrypted,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

function parsePasswordHash(storedHash: string): { hash: string; salt: string } {
  const [salt, hash] = storedHash.split(':');
  return { hash, salt };
}

export function getUsers(): User[] {
  const db = getDatabase();
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as UserRow[];
  return rows.map(mapRow);
}

export function getUserById(id: string): User | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  return row ? mapRow(row) : null;
}

export function getUserWithSecretsByUsername(username: string): UserWithSecrets | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
  return row ? mapRowWithSecrets(row) : null;
}

export function getUserByUsername(username: string): User | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
  return row ? mapRow(row) : null;
}

export interface CreateUserInput {
  username: string;
  password: string;
  realName: string;
  role: UserRole;
  publicKey: string;
  privateKeyEncrypted: string;
}

export function createUser(input: CreateUserInput): User {
  const db = getDatabase();
  const id = generateId();
  const { hash, salt } = hashPassword(input.password);
  const passwordHash = `${salt}:${hash}`;
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO users (id, username, password_hash, real_name, role, public_key, private_key_encrypted, created_at, last_login_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.username,
    passwordHash,
    input.realName,
    input.role,
    input.publicKey,
    input.privateKeyEncrypted,
    now,
    null,
    'active',
  );
  return getUserById(id)!;
}

export interface UpdateUserInput {
  username?: string;
  password?: string;
  realName?: string;
  role?: UserRole;
  status?: 'active' | 'disabled';
}

export function updateUser(id: string, input: UpdateUserInput): User | null {
  const db = getDatabase();
  const existing = getUserById(id);
  if (!existing) return null;
  const fields: string[] = [];
  const values: any[] = [];
  if (input.username !== undefined) {
    fields.push('username = ?');
    values.push(input.username);
  }
  if (input.password !== undefined) {
    const { hash, salt } = hashPassword(input.password);
    fields.push('password_hash = ?');
    values.push(`${salt}:${hash}`);
  }
  if (input.realName !== undefined) {
    fields.push('real_name = ?');
    values.push(input.realName);
  }
  if (input.role !== undefined) {
    fields.push('role = ?');
    values.push(input.role);
  }
  if (input.status !== undefined) {
    fields.push('status = ?');
    values.push(input.status);
  }
  if (fields.length === 0) return existing;
  values.push(id);
  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getUserById(id);
}

export function deleteUser(id: string): boolean {
  const db = getDatabase();
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  return result.changes > 0;
}

export function updateLastLogin(id: string): void {
  const db = getDatabase();
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(new Date().toISOString(), id);
}

export function verifyUserPassword(username: string, password: string): User | null {
  const user = getUserWithSecretsByUsername(username);
  if (!user) return null;
  const { hash, salt } = parsePasswordHash(user.passwordHash);
  if (!verifyPassword(password, hash, salt)) return null;
  if (user.status !== 'active') return null;
  updateLastLogin(user.id);
  return {
    id: user.id,
    username: user.username,
    realName: user.realName,
    role: user.role,
    publicKey: user.publicKey,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    status: user.status,
  };
}
