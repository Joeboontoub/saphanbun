import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { demoAuth } from '../auth/demo';
import type { AuthPort, Session } from '../auth/port';
import * as flow from '../domain/flow';
import { GENESIS, seal, sealAll } from '../domain/ledger';
import type { SealedEntry, Uid, User } from '../domain/types';
import { tally } from '../domain/vote';
import { seed } from './seed';

const KEY = 'saphanbun:v2';

export interface AppState extends flow.World {
  book: SealedEntry[];
  /** เวลาที่แต่ละคนเปิดดูแจ้งเตือนล่าสุด */
  readAt: Record<Uid, string>;
}

type Command = (w: flow.World, uid: Uid | null, now: Date) => flow.World;

export interface Store {
  state: AppState;
  auth: AuthPort;
  session: Session | null;
  me: User | null;
  /** สั่งงานในนามของคนที่ล็อกอินอยู่ ถ้าผิดกติกาจะโยนข้อผิดพลาดพร้อมข้อความภาษาไทย */
  run(command: Command): Promise<void>;
  markRead(): void;
  reset(): Promise<void>;
  /** ใช้เฉพาะรุ่นทดลอง */
  demo: { passVote(requestId: string): Promise<void>; endVote(requestId: string): Promise<void> };
}

async function fresh(): Promise<AppState> {
  const now = new Date();
  const w = seed(now);
  return { ...w, book: await sealAll(w.book), readAt: Object.fromEntries(w.users.map((u) => [u.uid, now.toISOString()])) };
}

// บางเบราว์เซอร์ปิดการเก็บข้อมูล แอปต้องยังใช้ได้ เพียงแต่ไม่จำข้อมูลหลังปิดหน้า
function load(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    return null;
  }
}
function save(s: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ไม่เป็นไร */
  }
}

async function makeAuth(): Promise<AuthPort> {
  if (import.meta.env.MODE !== 'single' && import.meta.env.VITE_FIREBASE_API_KEY) {
    return (await import('../auth/firebase')).firebaseAuth(import.meta.env);
  }
  return demoAuth();
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [auth, setAuth] = useState<AuthPort | null>(null);
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const live = useRef<AppState | null>(null);
  const who = useRef<Session | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const commit = (s: AppState) => {
    live.current = s;
    save(s);
    setState(s);
  };

  useEffect(() => {
    let on = true;
    let stop = () => {};
    void (async () => {
      const [data, port] = await Promise.all([load() ?? fresh(), makeAuth()]);
      if (!on) return;
      commit({ ...data, ...flow.settle(data, new Date()), book: data.book });
      setAuth(port);
      stop = port.watch((s) => {
        who.current = s;
        setSession(s);
      });
    })();
    return () => {
      on = false;
      stop();
    };
  }, []);

  const actions = useMemo(() => {
    // ทำทีละคำสั่งตามคิว เพื่อให้รหัสในสมุดบัญชีต่อกันถูกต้องเสมอ
    const run = (command: Command): Promise<void> => {
      const job = queue.current.then(async () => {
        const now = new Date();
        const before = live.current!;
        const next = command(flow.settle(before, now), who.current?.uid ?? null, now);
        const book = [...before.book];
        for (const e of next.book.slice(book.length)) book.push(await seal(e, book.at(-1)?.hash ?? GENESIS));
        commit({ ...next, book, readAt: live.current!.readAt });
      });
      queue.current = job.catch(() => undefined);
      return job;
    };
    const edit = (id: string, f: (r: flow.World['requests'][number], now: Date) => object) =>
      run((w, _uid, now) => flow.settle({ ...w, requests: w.requests.map((r) => (r.id === id && r.status === 'voting' ? { ...r, ...f(r, now) } : r)) }, now));
    return {
      run,
      markRead() {
        const uid = who.current?.uid;
        if (uid) commit({ ...live.current!, readAt: { ...live.current!.readAt, [uid]: new Date().toISOString() } });
      },
      async reset() {
        const s = await fresh();
        // คนที่สมัครเองยังล็อกอินอยู่ได้ ไม่ต้องสมัครใหม่
        const mine = live.current!.users.filter((u) => !s.users.some((x) => x.uid === u.uid));
        commit({ ...s, users: [...s.users, ...mine] });
      },
      demo: {
        passVote: (id: string) => edit(id, (r) => ({ yes: r.yes + Math.min(tally(r).missing, tally(r).waiting) })),
        endVote: (id: string) => edit(id, (_r, now) => ({ closesAt: now.toISOString() })),
      },
    };
  }, []);

  if (!state || !auth || session === undefined) return <div className="app loading" role="status">กำลังเปิดแอป</div>;
  const me = state.users.find((u) => u.uid === session?.uid) ?? null;
  return <Ctx.Provider value={{ state, auth, session, me, ...actions }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('ต้องใช้ useStore ภายใน StoreProvider');
  return v;
}
