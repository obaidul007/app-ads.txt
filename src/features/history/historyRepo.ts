import * as SQLite from 'expo-sqlite';

import { EccLevel } from '@/lib/qr/ecc';
import { PayloadType } from '@/lib/payload/types';

/**
 * On-device history store (plan §7).
 *
 * A single SQLite table covers both halves of the app. History is capped at
 * 500 rows with the oldest non-favourited entries pruned first. This data
 * never leaves the device.
 */

export type CodeKind = 'generated' | 'scanned';

export interface CodeRecord {
  id: string;
  kind: CodeKind;
  content: string;
  payloadType: PayloadType | null;
  fg: string | null;
  bg: string | null;
  size: number | null;
  ecc: EccLevel | null;
  createdAt: number;
  favourite: boolean;
}

const HISTORY_CAP = 500;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('qrstudio.db').then(async (db) => {
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS codes (
          id TEXT PRIMARY KEY NOT NULL,
          kind TEXT NOT NULL,
          content TEXT NOT NULL,
          payload_type TEXT,
          fg TEXT,
          bg TEXT,
          size INTEGER,
          ecc TEXT,
          created_at INTEGER NOT NULL,
          favourite INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS idx_codes_created_at ON codes (created_at DESC);
      `);
      return db;
    });
  }
  return dbPromise;
}

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function rowToRecord(row: any): CodeRecord {
  return {
    id: row.id,
    kind: row.kind,
    content: row.content,
    payloadType: row.payload_type ?? null,
    fg: row.fg ?? null,
    bg: row.bg ?? null,
    size: row.size ?? null,
    ecc: row.ecc ?? null,
    createdAt: row.created_at,
    favourite: !!row.favourite,
  };
}

/**
 * Fields required to record a code. `kind` and `content` are mandatory; the
 * generator-only columns (fg/bg/size/ecc) and the classified payload type are
 * optional, so a scanned code can be stored without them.
 */
export type NewCodeInput = Pick<CodeRecord, 'kind' | 'content'> &
  Partial<Omit<CodeRecord, 'kind' | 'content'>>;

export async function addCode(record: NewCodeInput): Promise<CodeRecord> {
  const db = await getDb();
  const full: CodeRecord = {
    id: record.id ?? genId(),
    kind: record.kind,
    content: record.content,
    payloadType: record.payloadType ?? null,
    fg: record.fg ?? null,
    bg: record.bg ?? null,
    size: record.size ?? null,
    ecc: record.ecc ?? null,
    createdAt: record.createdAt ?? Date.now(),
    favourite: record.favourite ?? false,
  };

  await db.runAsync(
    `INSERT OR REPLACE INTO codes
       (id, kind, content, payload_type, fg, bg, size, ecc, created_at, favourite)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      full.id,
      full.kind,
      full.content,
      full.payloadType,
      full.fg,
      full.bg,
      full.size,
      full.ecc,
      full.createdAt,
      full.favourite ? 1 : 0,
    ],
  );

  await prune();
  return full;
}

export async function listCodes(limit = 100): Promise<CodeRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync(
    `SELECT * FROM codes ORDER BY created_at DESC LIMIT ?`,
    [limit],
  );
  return rows.map(rowToRecord);
}

export async function deleteCode(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM codes WHERE id = ?`, [id]);
}

export async function setFavourite(id: string, favourite: boolean): Promise<void> {
  const db = await getDb();
  await db.runAsync(`UPDATE codes SET favourite = ? WHERE id = ?`, [
    favourite ? 1 : 0,
    id,
  ]);
}

export async function clearHistory(): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM codes`);
}

/**
 * Enforce the 500-row cap, pruning the oldest non-favourited entries first
 * (plan §7). Favourites are preserved even beyond the cap.
 */
export async function prune(cap = HISTORY_CAP): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM codes`,
  );
  const total = row?.count ?? 0;
  if (total <= cap) return;

  const excess = total - cap;
  await db.runAsync(
    `DELETE FROM codes WHERE id IN (
       SELECT id FROM codes
       WHERE favourite = 0
       ORDER BY created_at ASC
       LIMIT ?
     )`,
    [excess],
  );
}
