"use client";
// Musiqa pleyeri: bitta <audio> butun kabinet uchun. Sahifadan sahifaga o'tganda uzilmaydi
// (AppShell ichida turadi), test ekranlarida esa yo'q — imtihonda chalg'itmasin.
import { useSyncExternalStore } from "react";

export interface Track { id: string; title: string; artist: string; url: string; own?: boolean }
interface State { queue: Track[]; index: number; playing: boolean }

let state: State = { queue: [], index: 0, playing: false };
let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();
const emit = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

function el(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = "metadata";
    audio.addEventListener("ended", () => playerNext(true));
    audio.addEventListener("play", () => emit({ playing: true }));
    audio.addEventListener("pause", () => emit({ playing: false }));
    // Fayl ochilmasa (o'chirilgan yoki buzilgan) — keyingisiga o'tiladi
    audio.addEventListener("error", () => state.queue.length > 1 && playerNext(true));
  }
  return audio;
}

function load(index: number) {
  const t = state.queue[index];
  if (!t) return;
  const a = el();
  a.src = t.url;
  emit({ index });
  void a.play().catch(() => emit({ playing: false }));
}

export function playTracks(queue: Track[], index: number) {
  emit({ queue });
  load(index);
}
export function playerToggle() {
  const a = el();
  if (a.paused) void a.play().catch(() => {});
  else a.pause();
}
export function playerNext(auto = false) {
  if (!state.queue.length) return;
  const n = state.index + 1;
  // Oxirgi qo'shiqdan keyin: o'zi tugagan bo'lsa to'xtaydi, tugma bosilgan bo'lsa boshiga qaytadi
  if (n >= state.queue.length && auto) return emit({ playing: false });
  load(n % state.queue.length);
}
export function playerPrev() {
  if (!state.queue.length) return;
  const a = el();
  if (a.currentTime > 4) {
    a.currentTime = 0;
    return;
  }
  load((state.index - 1 + state.queue.length) % state.queue.length);
}
export function playerClose() {
  audio?.pause();
  if (audio) audio.removeAttribute("src");
  emit({ queue: [], index: 0, playing: false });
}
/** O'chirilgan qo'shiq navbatdan ham olinadi */
export function playerForget(id: string) {
  if (!state.queue.some((t) => t.id === id)) return;
  if (state.queue[state.index]?.id === id) return playerClose();
  const cur = state.queue[state.index];
  const queue = state.queue.filter((t) => t.id !== id);
  emit({ queue, index: Math.max(queue.indexOf(cur), 0) });
}
export const playerAudio = () => audio;

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const empty: State = { queue: [], index: 0, playing: false };
export const usePlayer = () => useSyncExternalStore(subscribe, () => state, () => empty);

// ---------- O'quvchining o'z qo'shiqlari (faqat shu qurilmada, IndexedDB) ----------
interface OwnRow { id: string; title: string; artist: string; blob: Blob; at: number }
const DB = "bandup-music";
const STORE = "tracks";
export const OWN_MAX_MB = 40;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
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
// Fayl manzillari (blob:) sahifa ochiq turguncha saqlanadi — ijro paytida uzilib qolmasin
const urls = new Map<string, string>();
const toTrack = (r: OwnRow): Track => {
  if (!urls.has(r.id)) urls.set(r.id, URL.createObjectURL(r.blob));
  return { id: r.id, title: r.title, artist: r.artist, url: urls.get(r.id)!, own: true };
};
export const listOwnTracks = async (): Promise<Track[]> => (await tx<OwnRow[]>("readonly", (s) => s.getAll())).sort((a, b) => a.at - b.at).map(toTrack);
export async function addOwnTrack(file: File): Promise<Track> {
  // "Ijrochi - Nomi.mp3" ko'rinishidagi fayl nomidan ajratib olinadi
  const base = file.name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_/g, " ").trim();
  const m = base.match(/^(.{1,80}?)\s+[-–—]\s+(.{1,120})$/);
  const row: OwnRow = { id: crypto.randomUUID(), title: (m ? m[2] : base).slice(0, 140) || "Qo'shiq", artist: m ? m[1].slice(0, 140) : "", blob: file, at: Date.now() };
  await tx("readwrite", (s) => s.put(row));
  return toTrack(row);
}
export async function deleteOwnTrack(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  const u = urls.get(id);
  if (u) URL.revokeObjectURL(u);
  urls.delete(id);
  playerForget(id);
}
