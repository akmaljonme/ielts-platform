"use client";
// Ovoz yozuvlarini brauzerning IndexedDB'sida saqlash (speaking mock va shadowing).
export interface Recording {
  id: string;
  kind: "speaking-mock" | "shadowing";
  refId: string;
  title: string;
  label: string; // "Part 2" / "Sentence 3"
  blob: Blob;
  durationSec: number;
  at: number;
}

const DB = "bandup-audio";
const STORE = "recordings";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const s = req.result.createObjectStore(STORE, { keyPath: "id" });
      s.createIndex("refId", "refId");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const r = fn(db.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export const saveRecording = (r: Recording) => tx("readwrite", (s) => s.put(r));
export const deleteRecording = (id: string) => tx("readwrite", (s) => s.delete(id));
export const listRecordings = async (): Promise<Recording[]> =>
  (await tx<Recording[]>("readonly", (s) => s.getAll())).sort((a, b) => b.at - a.at);
