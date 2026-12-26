import type { LedgerEntry, Satang, SealedEntry } from './types';

export const GENESIS = '0'.repeat(64);

export interface Totals {
  received: Satang;
  spent: Satang;
  balance: Satang;
}

export function totals(entries: LedgerEntry[]): Totals {
  let received = 0;
  let spent = 0;
  for (const e of entries) {
    // เงินที่คืนไม่ใช่เงินที่ใช้ไป จึงหักจากยอดรับ
    if (e.amount >= 0 || e.kind === 'refund') received += e.amount;
    else spent -= e.amount;
  }
  return { received, spent, balance: received - spent };
}

/** เพิ่มยอดคงเหลือหลังแต่ละรายการ (เรียงจากเก่าไปใหม่) */
export function withBalance<T extends LedgerEntry>(entries: T[]): (T & { balance: Satang })[] {
  let balance = 0;
  return entries.map((e) => ({ ...e, balance: (balance += e.amount) }));
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// เรียงช่องข้อมูลตายตัว เพื่อให้ข้อมูลเดิมได้รหัสเดิมเสมอ
function canonical(e: LedgerEntry, prevHash: string): string {
  return JSON.stringify([prevHash, e.id, e.projectId, e.at, e.kind, e.label, e.detail, e.amount, e.requestId ?? null]);
}

export async function seal(entry: LedgerEntry, prevHash: string): Promise<SealedEntry> {
  return { ...entry, prevHash, hash: await sha256(canonical(entry, prevHash)) };
}

export async function sealAll(entries: LedgerEntry[]): Promise<SealedEntry[]> {
  const out: SealedEntry[] = [];
  for (const e of entries) out.push(await seal(e, out.at(-1)?.hash ?? GENESIS));
  return out;
}

/** คืน id ของรายการแรกที่ถูกแก้ หรือ null ถ้าสมุดบัญชีถูกต้องทั้งเล่ม */
export async function findTampered(entries: SealedEntry[]): Promise<string | null> {
  let prev = GENESIS;
  for (const e of entries) {
    if (e.prevHash !== prev || (await sha256(canonical(e, prev))) !== e.hash) return e.id;
    prev = e.hash;
  }
  return null;
}
