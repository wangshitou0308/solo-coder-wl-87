import crypto from 'crypto';
import { getDatabase } from '../db/index.js';
import type { Case } from '../../shared/types/index.js';

interface CaseRow {
  id: string;
  case_number: string;
  case_name: string;
  description: string;
  created_by: string;
  created_at: string;
  status: 'active' | 'closed';
}

function mapRow(row: CaseRow): Case {
  return {
    id: row.id,
    caseNumber: row.case_number,
    caseName: row.case_name,
    description: row.description,
    createdBy: row.created_by,
    createdAt: row.created_at,
    status: row.status,
  };
}

function generateId(): string {
  return crypto.randomUUID();
}

export function getCases(): Case[] {
  const db = getDatabase();
  const rows = db.prepare('SELECT * FROM cases ORDER BY created_at DESC').all() as CaseRow[];
  return rows.map(mapRow);
}

export function getCaseById(id: string): Case | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as CaseRow | undefined;
  return row ? mapRow(row) : null;
}

export interface CreateCaseInput {
  caseNumber: string;
  caseName: string;
  description: string;
  createdBy: string;
}

export function createCase(input: CreateCaseInput): Case {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO cases (id, case_number, case_name, description, created_by, created_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(id, input.caseNumber, input.caseName, input.description, input.createdBy, now, 'active');
  return getCaseById(id)!;
}
