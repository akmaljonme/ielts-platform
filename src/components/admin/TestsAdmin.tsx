"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Eye, EyeOff, ExternalLink, Loader2, Pencil, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { PdfImport } from "./PdfImport";
import { aiFetch, supabase } from "@/lib/account";
import { applyAnswerKey, parseAnswerKey } from "@/lib/answer-key";
import { AUDIO_MAX_MB, isAudioUrl, uploadAudio, type UploadProgress as UploadProgressT } from "@/lib/audio-upload";
import { UploadProgress } from "./UploadProgress";
import {
  emptyForm, emptyGroup, emptyQ, emptySatQ, KIND_LABEL, KINDS, mcqOptions, mockRefs, parseTable, sharedOptions, tableBlanks, TYPE_META, validate,
  type CustomExam, type CustomKind, type CustomRow, type GroupForm, type GroupType, type ListeningForm, type QForm, type ReadingForm,
  type MockForm, type SatForm, type SatMockForm, type SatQForm, type SpeakingForm, type WritingForm,
} from "@/lib/custom";
import { cn, fmtDate } from "@/lib/utils";
import { SAT_DOMAIN_LABELS } from "../skills";

const KIND_HINT: Record<CustomKind, string> = {
  reading: "Matn va unga savollar: True/False, multiple choice, matching, completion va boshqalar.",
  listening: "Audio (yoki skript) va unga savollar: form, note, table completion, multiple choice.",
  writing: "Task 1 yoki Task 2 topshirig'i. O'quvchi yozadi, AI baholaydi.",
  speaking: "Part 1, 2 va 3 savollari. O'quvchi ovoz yozadi, AI tinglab baholaydi.",
  mock: "Siz qo'shgan Listening, Reading, Writing va Speaking testlaridan to'liq imtihon yig'ish.",
  "sat-mock": "Siz qo'shgan R&W va Math testlaridan modullar bilan to'liq imtihon yig'ish.",
  "sat-rw": "Qisqa matnli savollar to'plami, har birida 4 ta variant.",
  "sat-math": "Matematik savollar: 4 variantli yoki javobi yoziladigan.",
};

/** Mock formadagi bazada yo'q (o'chirilgan) qism id'larini olib tashlaydi — o'lik havolalar saqlanib qolmasin */
async function pruneMissingRefs(form: unknown): Promise<unknown> {
  const f = form as Partial<MockForm & SatMockForm>;
  const ids = mockRefs(form);
  if (!ids.length) return form;
  const { data } = await supabase().from("custom_tests").select("id").in("id", ids);
  if (!data) return form;
  const has = new Set((data as { id: string }[]).map((r) => r.id));
  const prune = (arr?: string[]) => (arr ?? []).filter((i) => has.has(i));
  const keep = (id?: string) => (id && has.has(id) ? id : "");
  return { ...f, listening: prune(f.listening), reading: prune(f.reading), rw: prune(f.rw), math: prune(f.math), writing1: keep(f.writing1), writing2: keep(f.writing2), speaking: keep(f.speaking) };
}

/** `openId` — shu testni darhol tahrirlash uchun ochish (tayyor testdan nusxa olinganda) */
/**
 * Admin uchun testlar ro'yxati. Reading/Listening testlarining to'g'ri javoblari, izoh va dalillari bazada
 * alohida yopiq jadvalda (answer_keys) turadi — tahrirlash uchun ular shu yerda formaga qaytarib qo'shiladi.
 * Saqlashda baza ularni yana o'zi ajratib oladi.
 */
async function fetchRowsWithAnswers(exam: CustomExam): Promise<CustomRow[]> {
  const db = supabase();
  const { data } = await db.from("custom_tests").select("*").eq("exam", exam).order("created_at", { ascending: false });
  const rows = (data as CustomRow[]) ?? [];
  const refs = rows.filter((r) => ["reading", "listening", "sat-rw", "sat-math"].includes(r.kind)).map((r) => `custom:${r.id}`);
  if (!refs.length) return rows;
  const { data: keys } = await db.from("answer_keys").select("ref,items").in("ref", refs);
  const byRef = new Map((keys ?? []).map((k) => [k.ref as string, k.items as Record<string, { a?: string; ex?: string; ev?: string; lines?: unknown }>]));
  return rows.map((r) => {
    const items = byRef.get(`custom:${r.id}`);
    const f = r.form as { groups?: GroupForm[] };
    if (!items) return r;
    if (r.kind === "sat-rw" || r.kind === "sat-math") {
      const sf = r.form as SatForm;
      if (!Array.isArray(sf.questions)) return r;
      return { ...r, form: { ...sf, questions: sf.questions.map((q, i) => (items[`q${i}`] && !q.answer ? { ...q, answer: items[`q${i}`].a ?? "", explanation: items[`q${i}`].ex ?? "" } : q)) } };
    }
    if (!Array.isArray(f.groups)) return r;
    const groups = f.groups.map((g, gi) => ({
      ...g,
      questions: g.questions.map((q, qi) => {
        const k = items[`g${gi}-q${qi}`];
        // Formada javob bo'lsa (hali ajratilmagan eski yozuv) — o'shani qoldiramiz
        return k && !q.answer ? { ...q, answer: k.a ?? "", explanation: k.ex ?? "", evidence: k.ev ?? "" } : q;
      }),
    }));
    // Listening skripti ham (audio bo'lsa) kalit bilan birga saqlanadi — tahrirlash uchun formaga qaytariladi
    const sc = items._script?.lines;
    const script = r.kind === "listening" && typeof sc === "string" && !(r.form as { script?: string }).script ? { script: sc } : {};
    return { ...r, form: { ...f, ...script, groups } };
  });
}

export function TestsAdmin({ exam, openId, onOpened }: { exam: CustomExam; openId?: string | null; onOpened?: () => void }) {
  const [rows, setRows] = useState<CustomRow[] | null>(null);
  const [importing, setImporting] = useState(false);
  const [filter, setFilter] = useState<CustomKind | "all">("all");
  const [q, setQ] = useState("");
  // Bir nechta testni belgilab, birdaniga o'chirish yoki yashirish
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMsg, setBulkMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ id: string | null; kind: CustomKind; title: string; published: boolean; form: unknown } | null>(null);

  const load = useCallback(async () => {
    setRows(await fetchRowsWithAnswers(exam));
  }, [exam]);

  useEffect(() => {
    let on = true;
    void fetchRowsWithAnswers(exam).then((r) => on && setRows(r));
    return () => {
      on = false;
    };
  }, [exam]);

  // Tayyor testdan olingan nusxani ro'yxat yuklangach ochamiz
  const pending = !edit && openId ? rows?.find((r) => r.id === openId) : undefined;
  useEffect(() => {
    if (!pending) return;
    let on = true;
    void Promise.resolve().then(() => {
      if (!on) return;
      setEdit({ id: pending.id, kind: pending.kind, title: pending.title, published: pending.published, form: pending.form });
      onOpened?.();
    });
    return () => {
      on = false;
    };
  }, [pending, onOpened]);

  /** Mock ochilganda uning qismlari ham ochiladi — aks holda o'quvchi ularni ko'ra olmaydi */
  async function togglePublished(r: CustomRow) {
    const next = !r.published;
    await supabase().from("custom_tests").update({ published: next }).eq("id", r.id);
    if (next && (r.kind === "mock" || r.kind === "sat-mock")) {
      const f = r.form as Partial<MockForm & SatMockForm>;
      const ids = [...(f.listening ?? []), ...(f.reading ?? []), f.writing1, f.writing2, f.speaking, ...(f.rw ?? []), ...(f.math ?? [])].filter(Boolean) as string[];
      if (ids.length) await supabase().from("custom_tests").update({ published: true }).in("id", ids);
    }
    await load();
  }

  if (importing)
    return (
      <PdfImport
        exam={exam}
        onClose={async (changed) => {
          setImporting(false);
          if (changed) await load();
        }}
      />
    );

  if (edit)
    return (
      <Editor
        exam={exam}
        initial={edit}
        onClose={async (changed) => {
          setEdit(null);
          if (changed) await load();
        }}
      />
    );

  const shown = (rows ?? []).filter((r) => (filter === "all" || r.kind === filter) && (!q.trim() || r.title.toLowerCase().includes(q.trim().toLowerCase())));
  // Mock'lar o'chirilgan qismlarga havola qilib qolmasin: o'chirishdan oldin tekshiramiz va ro'yxatda belgilaymiz
  const existingIds = new Set((rows ?? []).map((r) => r.id));
  const mockRows = (rows ?? []).filter((r) => r.kind === "mock" || r.kind === "sat-mock");
  const missingCount = (r: CustomRow) => mockRefs(r.form).filter((i) => !existingIds.has(i)).length;
  const usedBy = (ids: string[]) => {
    const del = new Set(ids);
    return mockRows.map((r) => ({ title: r.title, n: mockRefs(r.form).filter((i) => del.has(i)).length })).filter((x) => x.n > 0);
  };
  // Faqat hozir ro'yxatda ko'rinib turgan belgilanganlar hisobga olinadi (filtr o'zgarsa, yashiringanlari o'chirilmaydi)
  const chosen = shown.filter((r) => picked.has(r.id));
  const allOn = shown.length > 0 && chosen.length === shown.length;
  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  async function bulk(action: "delete" | "hide" | "show") {
    const ids = chosen.map((r) => r.id);
    if (!ids.length) return;
    if (action === "delete") {
      const names = chosen.slice(0, 5).map((r) => `• ${r.title}`).join("\n") + (chosen.length > 5 ? `\n… va yana ${chosen.length - 5} ta` : "");
      const used = usedBy(ids);
      const warn = used.length ? `\n\nDIQQAT: bu testlar quyidagi mock'larda ishlatilgan. O'chirilsa, mock'dan o'sha bo'limlar yo'qoladi:\n${used.map((u) => `• ${u.title} (${u.n} ta qism)`).join("\n")}` : "";
      if (!window.confirm(`${ids.length} ta test butunlay o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.\n\n${names}${warn}`)) return;
    }
    setBulkBusy(true);
    setBulkMsg(null);
    const db = supabase().from("custom_tests");
    const { error } = action === "delete" ? await db.delete().in("id", ids) : await db.update({ published: action === "show" }).in("id", ids);
    setBulkBusy(false);
    if (error) setBulkMsg("Bajarib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.");
    else {
      setBulkMsg(action === "delete" ? `${ids.length} ta test o'chirildi.` : action === "hide" ? `${ids.length} ta test yashirildi.` : `${ids.length} ta test o'quvchilarga ochildi.`);
      setPicked(new Set());
    }
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="card p-5 sm:p-6">
        <h2 className="text-3xl">Yangi test qo&apos;shish</h2>
        <p className="mt-2 text-sm text-ink-600">Test turini tanlang. Saqlaganingizdan so&apos;ng u o&apos;quvchilarga tegishli bo&apos;limda &quot;Qo&apos;shimcha testlar&quot; ostida ko&apos;rinadi.</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {KINDS[exam].map((k) => (
            <button
              key={k}
              onClick={() => setEdit({ id: null, kind: k, title: "", published: true, form: emptyForm(k) })}
              className="flex h-full flex-col justify-start rounded-3xl bg-ink-100 p-5 text-left transition-colors hover:bg-ink-200"
            >
              <div className="flex items-center gap-2 text-lg font-bold">
                <Plus className="h-5 w-5" /> {KIND_LABEL[k]}
              </div>
              <div className="mt-2 text-xs leading-relaxed opacity-80">{KIND_HINT[k]}</div>
            </button>
          ))}
          <button onClick={() => setImporting(true)} className="flex h-full flex-col justify-start rounded-3xl border-2 border-dashed border-ink-200 p-5 text-left transition-colors hover:border-ink-900">
            <div className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="h-5 w-5" /> PDF yoki HTML&apos;dan AI bilan
            </div>
            <div className="mt-2 text-xs leading-relaxed opacity-80">Test yoki to&apos;liq mock faylini (PDF yoki .html) yuklang — AI savollarni o&apos;zi ajratib, tahrirlanadigan testga aylantiradi.</div>
          </button>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl">Qo&apos;shilgan testlar</h2>
          <div className="flex flex-wrap gap-2">
            <select value={filter} onChange={(e) => setFilter(e.target.value as CustomKind | "all")} className="input w-auto">
              <option value="all">Hamma turlar</option>
              {KINDS[exam].map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
            </select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nomi bo'yicha qidirish" className="input w-56" />
          </div>
        </div>
        {!rows ? (
          <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">Hali test qo&apos;shilmagan.</p>
        ) : (
          <>
          <div className="mt-4 flex min-h-11 flex-wrap items-center gap-2 rounded-2xl border border-ink-200 px-4 py-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
              <input
                type="checkbox"
                checked={allOn}
                ref={(el) => {
                  if (el) el.indeterminate = chosen.length > 0 && !allOn;
                }}
                onChange={() => setPicked(allOn ? new Set() : new Set(shown.map((r) => r.id)))}
                className="h-[18px] w-[18px] accent-[var(--accent)]"
              />
              {chosen.length ? `${chosen.length} ta belgilandi` : `Hammasini belgilash (${shown.length})`}
            </label>
            {chosen.length > 0 && (
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <button disabled={bulkBusy} onClick={() => void bulk("hide")} className="btn-secondary btn-sm"><EyeOff className="h-3.5 w-3.5" /> Yashirish</button>
                <button disabled={bulkBusy} onClick={() => void bulk("show")} className="btn-secondary btn-sm"><Eye className="h-3.5 w-3.5" /> Ko&apos;rsatish</button>
                <button disabled={bulkBusy} onClick={() => void bulk("delete")} className="btn btn-sm text-white" style={{ backgroundColor: "#dc2626" }}>
                  {bulkBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} O&apos;chirish ({chosen.length})
                </button>
                <button disabled={bulkBusy} onClick={() => setPicked(new Set())} className="btn-ghost btn-sm">Bekor qilish</button>
              </div>
            )}
          </div>
          {bulkMsg && <p role="status" className="mt-2 text-sm font-semibold text-ink-700">{bulkMsg}</p>}
          {shown.length === 0 && <p className="mt-4 text-sm text-ink-600">Bu filtr bo&apos;yicha test topilmadi.</p>}
          <ul className="mt-2 space-y-2">
            {shown.map((r) => (
              <li key={r.id} className={cn("flex flex-wrap items-center gap-3 rounded-2xl bg-ink-100 p-3 pl-4", !r.published && "opacity-60", picked.has(r.id) && "ring-2 ring-[var(--accent)]")}>
                <input type="checkbox" checked={picked.has(r.id)} onChange={() => toggle(r.id)} aria-label={`"${r.title}" testini belgilash`} className="h-[18px] w-[18px] shrink-0 accent-[var(--accent)]" />
                <div className="min-w-0 flex-1 cursor-pointer" onClick={() => toggle(r.id)}>
                  <div className="truncate font-bold">{r.title}</div>
                  <div className="text-xs text-ink-600">
                    {KIND_LABEL[r.kind]} · {fmtDate(r.created_at, true)} · {r.published ? "o'quvchilarga ko'rinadi" : "yashirilgan"}
                  </div>
                  {missingCount(r) > 0 && (
                    <div className="text-xs font-semibold text-amber-700">{missingCount(r)} ta qism topilmadi (o&apos;chirilgan) — tahrirlab qayta tanlang.</div>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Link href={`/custom?id=${r.id}`} target="_blank" title="O'quvchi ko'rinishida ochish" className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button
                    title={r.published ? "Yashirish" : "Ko'rsatish"}
                    onClick={() => void togglePublished(r)}
                    className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900"
                  >
                    {r.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button title="Tahrirlash" onClick={() => setEdit({ id: r.id, kind: r.kind, title: r.title, published: r.published, form: r.form })} className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    title="Nusxa olish"
                    onClick={async () => {
                      await supabase().from("custom_tests").insert({ exam, kind: r.kind, title: `${r.title} (nusxa)`.slice(0, 140), form: r.form, published: false });
                      await load();
                    }}
                    className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    title="O'chirish"
                    onClick={async () => {
                      const used = usedBy([r.id]);
                      const extra = used.length ? `\n\nDIQQAT: bu test "${used.map((u) => u.title).join('", "')}" mock tarkibida ishlatilgan. O'chirilsa, mock'dan bu bo'lim yo'qoladi.` : "";
                      if (!window.confirm(`"${r.title}" testi o'chirilsinmi?${extra}`)) return;
                      await supabase().from("custom_tests").delete().eq("id", r.id);
                      await load();
                    }}
                    className="grid h-9 w-9 place-items-center rounded-full text-red-600 transition-colors hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------- Tahrirlagich ----------------

/** `group` — ichida bir nechta tugma bo'lsa (label ichidagi tugmalar noto'g'ri ishlaydi) */
function Field({ label, hint, group, children }: { label: string; hint?: string; group?: boolean; children: React.ReactNode }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="block">
      <span className="text-xs font-bold text-ink-700">{label}</span>
      {hint && <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </Tag>
  );
}

function Editor({
  exam, initial, onClose,
}: {
  exam: CustomExam;
  initial: { id: string | null; kind: CustomKind; title: string; published: boolean; form: unknown };
  onClose: (changed: boolean) => void;
}) {
  const { kind } = initial;
  const [title, setTitle] = useState(initial.title);
  const [published, setPublished] = useState(initial.published);
  const [form, setForm] = useState<unknown>(initial.form);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function save() {
    // Mock'larda o'chirilgan qismlarga qolgan havolalarni saqlashdan oldin tozalaymiz
    const data = kind === "mock" || kind === "sat-mock" ? await pruneMissingRefs(form) : form;
    const errs = validate(kind, title, data);
    setErrors(errs);
    if (errs.length) return;
    setBusy(true);
    const payload = { exam, kind, title: title.trim(), form: data, published, updated_at: new Date().toISOString() };
    const { error } = initial.id
      ? await supabase().from("custom_tests").update(payload).eq("id", initial.id)
      : await supabase().from("custom_tests").insert(payload);
    // Mock o'quvchilarga ochilsa, uning qismlari ham ochilishi shart — aks holda bo'limlar o'quvchiga ko'rinmay qoladi
    if (!error && published && (kind === "mock" || kind === "sat-mock")) {
      const ids = mockRefs(data);
      if (ids.length) await supabase().from("custom_tests").update({ published: true }).in("id", ids);
    }
    setBusy(false);
    if (error) return setErrors(["Saqlab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring."]);
    onClose(true);
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <button onClick={() => onClose(false)} className="btn-ghost btn-sm">
          <ArrowLeft className="h-4 w-4" /> Orqaga
        </button>
        <span className="chip bg-ink-900 py-1 text-white">{KIND_LABEL[kind]}</span>
        <span className="text-sm font-semibold text-ink-600">{initial.id ? "Testni tahrirlash" : "Yangi test"}</span>
      </div>

      <div className="card space-y-4 p-5 sm:p-6">
        <Field label="Test nomi *" hint="O'quvchilar ro'yxatda shu nomni ko'radi.">
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 140))} placeholder="Masalan: The History of Tea" className="input text-base" />
        </Field>
        {kind === "reading" && <ReadingFields f={form as ReadingForm} set={setForm} />}
        {kind === "listening" && <ListeningFields exam={exam} f={form as ListeningForm} set={setForm} />}
        {kind === "writing" && <WritingFields exam={exam} f={form as WritingForm} set={setForm} />}
        {kind === "speaking" && <SpeakingFields f={form as SpeakingForm} set={setForm} />}
        {kind === "mock" && <MockFields exam={exam} f={form as MockForm} set={setForm} />}
        {kind === "sat-mock" && <SatMockFields f={form as SatMockForm} set={setForm} />}
      </div>

      {(kind === "reading" || kind === "listening") && (
        <Groups skill={kind} groups={(form as ReadingForm).groups} set={(groups) => setForm({ ...(form as object), groups })} />
      )}
      {(kind === "sat-rw" || kind === "sat-math") && <SatFields kind={kind} f={form as SatForm} set={setForm} />}

      <div className="card sticky bottom-3 space-y-3 p-4">
        {errors.length > 0 && (
          <ul className="space-y-1 rounded-2xl bg-red-500/15 px-4 py-3 text-sm font-medium text-red-700">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
            O&apos;quvchilarga ko&apos;rsatilsin
          </label>
          <button onClick={() => void save()} disabled={busy} className="btn-primary px-8 py-3">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Saqlash
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------- Reading / Listening / Writing maydonlari ----------------

function ReadingFields({ f, set }: { f: ReadingForm; set: (f: ReadingForm) => void }) {
  return (
    <>
      <Field label="Matn (passage) *" hint="Abzaslar orasida bitta bo'sh qator qoldiring.">
        <textarea value={f.text} onChange={(e) => set({ ...f, text: e.target.value })} rows={12} placeholder="Matnni shu yerga joylang..." className="input resize-y font-serif text-[15px] leading-relaxed" />
      </Field>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={f.labeled} onChange={(e) => set({ ...f, labeled: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" />
          Abzaslarni A, B, C deb belgilash (matching savollari uchun)
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Qiyinlik
          <select value={f.difficulty} onChange={(e) => set({ ...f, difficulty: e.target.value as ReadingForm["difficulty"] })} className="input w-auto py-1.5">
            <option value="oson">Oson</option>
            <option value="o'rta">O&apos;rta</option>
            <option value="qiyin">Qiyin</option>
          </select>
        </label>
      </div>
    </>
  );
}

/** Faylsiz yo'l: audio boshqa joyda (masalan, Google Drive emas, to'g'ridan-to'g'ri .mp3 havola) tursa — havolasini qo'yish */
function AudioLink({ onUrl }: { onUrl: (url: string) => void }) {
  const [v, setV] = useState("");
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder="yoki audio havolasi: https://…/audio.mp3" className="input h-9 min-w-0 flex-1 text-xs" />
      <button type="button" disabled={!isAudioUrl(v)} onClick={() => onUrl(v.trim())} className="btn-secondary btn-sm disabled:opacity-50">Qo&apos;shish</button>
      <span className="basis-full text-[11px] text-ink-500">Fayl: MP3, M4A, WAV, OGG. {AUDIO_MAX_MB} MB dan katta fayl avtomatik siqiladi.</span>
    </div>
  );
}

function ListeningFields({ exam, f, set }: { exam: CustomExam; f: ListeningForm; set: (f: ListeningForm) => void }) {
  const [uploading, setUploading] = useState(false);
  const [prog, setProg] = useState<{ p: UploadProgressT; name: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setErr(null);
    setProg({ p: { pct: 0, loaded: 0, total: file.size }, name: file.name });
    const res = await uploadAudio(exam, file, (p) => setProg({ p, name: file.name }));
    setUploading(false);
    setProg(null);
    if ("error" in res) return setErr(res.error);
    set({ ...f, audioUrl: res.url });
  }

  return (
    <>
      <Field label="Kontekst" hint="O'quvchi tinglashdan oldin ko'radigan bir gap.">
        <input value={f.context} onChange={(e) => set({ ...f, context: e.target.value })} placeholder="You will hear a woman booking a hotel room." className="input" />
      </Field>
      <div>
        <span className="text-xs font-bold text-ink-700">Audio</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">Shu qismning o&apos;z audiosi. Audio bo&apos;lmasa, quyidagi skriptni brauzerning sun&apos;iy ovozi o&apos;qiydi. Butun Listening uchun bitta umumiy audiongiz bo&apos;lsa, bu yerni bo&apos;sh qoldirib, uni &quot;To&apos;liq mock&quot; yaratishda yuklang.</span>
        {f.audioUrl ? (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <audio controls src={f.audioUrl} className="h-10 max-w-full" />
            <button type="button" onClick={() => set({ ...f, audioUrl: "" })} className="btn-ghost btn-sm">
              <Trash2 className="h-3.5 w-3.5" /> Olib tashlash
            </button>
          </div>
        ) : (
          <label className="btn-secondary btn-sm mt-2 cursor-pointer">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Audio tanlash
            <input
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.opus"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file);
                e.target.value = "";
              }}
            />
          </label>
        )}
        {!f.audioUrl && <AudioLink onUrl={(u) => set({ ...f, audioUrl: u })} />}
        {uploading && prog && <UploadProgress p={prog.p} name={prog.name} />}
        {err && <p role="alert" className="mt-2 rounded-xl bg-red-500/10 px-3 py-2 text-xs font-semibold leading-relaxed text-red-700">{err}</p>}
      </div>
      <Field label="Skript" hint={'Har bir gap yangi qatorda, "Kim: nima dedi" ko\'rinishida. Natijada o\'quvchiga ko\'rsatiladi.'}>
        <textarea value={f.script} onChange={(e) => set({ ...f, script: e.target.value })} rows={8} placeholder={"Receptionist: Good morning, how can I help you?\nWoman: I'd like to book a room for two nights."} className="input resize-y text-sm leading-relaxed" />
      </Field>
      <label className="flex items-center gap-2 text-sm font-semibold">
        Aksent
        <select value={f.accent} onChange={(e) => set({ ...f, accent: e.target.value as ListeningForm["accent"] })} className="input w-auto py-1.5">
          <option value="british">British</option>
          <option value="american">American</option>
          <option value="australian">Australian</option>
        </select>
      </label>
    </>
  );
}

const W1 = [["line-graph", "Line graph"], ["bar-chart", "Bar chart"], ["pie-chart", "Pie chart"], ["table", "Table"], ["process", "Process"], ["map", "Map"], ["mixed", "Mixed charts"]] as const;
const W2 = [["opinion", "Opinion (Agree/Disagree)"], ["discussion", "Discussion (Both views)"], ["advantages-disadvantages", "Advantages & Disadvantages"], ["problem-solution", "Problem & Solution"], ["two-part", "Two-part question"]] as const;

function WritingFields({ exam, f, set }: { exam: CustomExam; f: WritingForm; set: (f: WritingForm) => void }) {
  const types = f.task === 1 ? W1 : W2;
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setErr(null);
    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${exam}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase().storage.from("materials").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setErr("Rasm yuklanmadi. PNG, JPG yoki WebP, 25 MB gacha bo'lsin.");
    set({ ...f, image: supabase().storage.from("materials").getPublicUrl(path).data.publicUrl });
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex rounded-full bg-ink-100 p-1">
          {([1, 2] as const).map((t) => (
            <button key={t} type="button" onClick={() => set({ ...f, task: t, type: t === 1 ? "bar-chart" : "opinion" })} className={cn("rounded-full px-5 py-2 text-sm font-bold", f.task === t ? "bg-ink-900 text-white" : "text-ink-600")}>
              Task {t}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Turi
          <select value={f.type} onChange={(e) => set({ ...f, type: e.target.value as WritingForm["type"] })} className="input w-auto py-1.5">
            {types.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </label>
      </div>
      <Field label="Mavzu" hint="Qisqa nom: Education, Technology...">
        <input value={f.topic} onChange={(e) => set({ ...f, topic: e.target.value })} placeholder="Education" className="input" />
      </Field>
      <Field label="Topshiriq matni *" hint="Imtihondagidek to'liq matn.">
        <textarea value={f.prompt} onChange={(e) => set({ ...f, prompt: e.target.value })} rows={6} placeholder="Some people think that ... To what extent do you agree or disagree?" className="input resize-y leading-relaxed" />
      </Field>
      {f.task === 1 && (
        <>
          <Field label="Grafik, jadval yoki xarita rasmi" hint="O'quvchi topshiriq ostida shu rasmni ko'radi." group>
            {f.image ? (
              <div className="flex flex-wrap items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.image} alt="Task 1 rasmi" className="max-h-56 rounded-xl border border-ink-200" />
                <button type="button" onClick={() => set({ ...f, image: "" })} className="btn-ghost btn-sm">Olib tashlash</button>
              </div>
            ) : (
              <label className="btn-secondary btn-sm cursor-pointer">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Rasm yuklash
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(file);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
            {err && <p className="mt-2 text-sm font-medium text-red-700">{err}</p>}
          </Field>
          <Field label={f.image ? "Rasmdagi ma'lumot (AI uchun) *" : "Grafik yoki jadvaldagi ma'lumot"} hint="AI rasmni ko'rmaydi — inshoni to'g'ri baholashi uchun asosiy raqamlarni matn bilan yozing: har bir fakt yangi qatorda. Rasm bo'lmasa, o'quvchi ham shuni ko'radi.">
            <textarea value={f.visual} onChange={(e) => set({ ...f, visual: e.target.value })} rows={6} placeholder={"2010: cars 45%, buses 30%, trains 25%\n2020: cars 38%, buses 27%, trains 35%"} className="input resize-y text-sm leading-relaxed" />
          </Field>
        </>
      )}
      <Field label="Namuna javob (ixtiyoriy)" hint="Band 8–9 darajasidagi insho. O'quvchi o'z inshosini yozib, tekshirtirgandan keyingina ko'radi.">
        <textarea value={f.model ?? ""} onChange={(e) => set({ ...f, model: e.target.value })} rows={8} placeholder="The bar chart illustrates ..." className="input resize-y font-serif leading-relaxed" />
      </Field>
    </>
  );
}

// ---------------- Speaking ----------------

function SpeakingFields({ f, set }: { f: SpeakingForm; set: (f: SpeakingForm) => void }) {
  const area = (k: keyof SpeakingForm, rows: number, placeholder: string) => (
    <textarea value={f[k]} onChange={(e) => set({ ...f, [k]: e.target.value })} rows={rows} placeholder={placeholder} className="input resize-y text-sm leading-relaxed" />
  );
  return (
    <>
      <p className="rounded-2xl bg-ink-100 px-4 py-3 text-xs leading-relaxed text-ink-700">
        Savollarni brauzer ovoz chiqarib o&apos;qiydi, o&apos;quvchi javobini yozib oladi. Oxirida AI yozuvlarni tinglab, taxminiy band va maslahat beradi.
      </p>
      <Field label="Part 1 — mavzu" hint="Masalan: Hometown, Work or study">
        <input value={f.topic1} onChange={(e) => set({ ...f, topic1: e.target.value })} placeholder="Free time" className="input" />
      </Field>
      <Field label="Part 1 — savollar *" hint="Har bir savol yangi qatorda (odatda 3–5 ta).">
        {area("questions1", 4, "What do you usually do in your free time?\nDo you prefer spending time alone or with friends?")}
      </Field>
      <Field label="Part 2 — cue card *" hint="Asosiy topshiriq gapi.">
        {area("cue", 2, "Describe a book that you enjoyed reading.")}
      </Field>
      <Field label={'Part 2 — "You should say" bandlari'} hint="Har biri yangi qatorda.">
        {area("points", 4, "what the book was\nwhen you read it\nwhat it was about\nand explain why you enjoyed it")}
      </Field>
      <Field label="Part 2 — qo'shimcha savol" hint="Ixtiyoriy, cue carddan keyin beriladi.">
        <input value={f.followUp} onChange={(e) => set({ ...f, followUp: e.target.value })} placeholder="Do you often read books?" className="input" />
      </Field>
      <Field label="Part 3 — mavzu">
        <input value={f.topic3} onChange={(e) => set({ ...f, topic3: e.target.value })} placeholder="Reading and society" className="input" />
      </Field>
      <Field label="Part 3 — savollar *" hint="Har bir savol yangi qatorda (odatda 3–5 ta).">
        {area("questions3", 4, "Why do some people prefer films to books?\nHow has technology changed the way people read?")}
      </Field>
    </>
  );
}

// ---------------- To'liq mock ----------------

function useMyTests() {
  const [rows, setRows] = useState<{ id: string; kind: CustomKind; title: string }[] | null>(null);
  useEffect(() => {
    let on = true;
    void supabase()
      .from("custom_tests")
      .select("id,kind,title")
      .order("created_at", { ascending: false })
      .then(({ data }) => on && setRows((data as { id: string; kind: CustomKind; title: string }[]) ?? []));
    return () => {
      on = false;
    };
  }, []);
  return rows;
}

/** Bir nechta test tanlash: bosilgan tartibda raqamlanadi */
function PickMany({ label, hint, options, value, onChange, max }: { label: string; hint: string; options: { id: string; title: string }[]; value: string[]; onChange: (v: string[]) => void; max: number }) {
  // Bazada yo'q (o'chirilgan) id'lar limitni band qilmasin — faqat ro'yxatda ko'rinayotganlar sanaladi
  const live = value.filter((v) => options.some((o) => o.id === v));
  return (
    <Field label={label} hint={hint} group>
      {options.length === 0 ? (
        <p className="rounded-2xl bg-ink-100 px-4 py-3 text-sm text-ink-600">Bu turda hali test yo&apos;q. Avval &quot;Testlar&quot; bo&apos;limida qo&apos;shing.</p>
      ) : (
        <div className="space-y-1.5">
          {options.map((o) => {
            const i = live.indexOf(o.id);
            const on = i >= 0;
            return (
              <button
                key={o.id}
                type="button"
                disabled={!on && live.length >= max}
                onClick={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])}
                className={cn("flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-semibold transition-colors disabled:opacity-40", on ? "border-brand-500 bg-brand-500/10" : "border-ink-200 bg-white hover:border-ink-300")}
              >
                <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold", on ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-500")}>{on ? i + 1 : ""}</span>
                {o.title}
              </button>
            );
          })}
        </div>
      )}
    </Field>
  );
}
function PickOne({ label, hint, options, value, onChange }: { label: string; hint?: string; options: { id: string; title: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label} hint={hint}>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input">
        <option value="">— kiritilmaydi —</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.title}</option>
        ))}
      </select>
    </Field>
  );
}

function MockFields({ exam, f, set }: { exam: CustomExam; f: MockForm; set: (f: MockForm) => void }) {
  const tests = useMyTests();
  const [uploading, setUploading] = useState(false);
  const [prog, setProg] = useState<{ p: UploadProgressT; name: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  async function upload(file: File) {
    setUploading(true);
    setErr(null);
    setProg({ p: { pct: 0, loaded: 0, total: file.size }, name: file.name });
    const res = await uploadAudio(exam, file, (p) => setProg({ p, name: file.name }));
    setUploading(false);
    setProg(null);
    if ("error" in res) return setErr(res.error);
    set({ ...f, listeningAudio: res.url });
  }
  if (!tests) return <Loader2 className="h-5 w-5 animate-spin text-ink-500" />;
  const of = (k: CustomKind) => tests.filter((t) => t.kind === k);
  const has = new Set(tests.map((t) => t.id));
  const dangling =
    f.listening.filter((i) => !has.has(i)).length +
    f.reading.filter((i) => !has.has(i)).length +
    [f.writing1, f.writing2, f.speaking].filter((i) => i && !has.has(i)).length;
  return (
    <>
      <p className="rounded-2xl bg-ink-100 px-4 py-3 text-xs leading-relaxed text-ink-700">
        To&apos;liq mock siz qo&apos;shgan testlardan yig&apos;iladi. O&apos;quvchi bo&apos;limlarni birma-bir topshiradi: Listening va Reading avtomatik tekshiriladi, Writing va Speaking&apos;ni AI baholaydi, oxirida umumiy band chiqadi.
      </p>
      {dangling > 0 && (
        <p className="rounded-2xl bg-amber-500/15 px-4 py-3 text-sm font-semibold leading-relaxed text-amber-800">
          {dangling} ta tanlangan qism bazada topilmadi (o&apos;chirilgan) — saqlashda ular ro&apos;yxatdan olib tashlanadi. Avval ularni qayta import qiling, keyin pastdan qayta tanlang.
        </p>
      )}
      <PickMany label="Listening qismlari" hint="Haqiqiy imtihonda 4 ta. Bosilgan tartibda Part 1, 2, 3, 4 bo'ladi." options={of("listening")} value={f.listening} onChange={(listening) => set({ ...f, listening })} max={4} />
      <Field label="Listening audiosi" hint="Ikki usul bor. 1) Har bir qismning o'z audiosi — uni Listening testining o'zida yuklaysiz. 2) Butun Listening uchun bitta umumiy audio — shu yerga yuklang (masalan, Cambridge testining 30 daqiqalik to'liq yozuvi). Umumiy audio yuklansa, qismlarning o'z audiosi o'rniga shu eshittiriladi." group>
        {f.listeningAudio ? (
          <div className="flex flex-wrap items-center gap-3">
            <audio controls src={f.listeningAudio} className="h-10 max-w-full" />
            <button type="button" onClick={() => set({ ...f, listeningAudio: "" })} className="btn-ghost btn-sm">Olib tashlash (har qism o&apos;z audiosi bilan)</button>
          </div>
        ) : (
          <label className="btn-secondary btn-sm cursor-pointer">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Umumiy audio yuklash
            <input
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.opus"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file);
                e.target.value = "";
              }}
            />
          </label>
        )}
        {!f.listeningAudio && <AudioLink onUrl={(u) => set({ ...f, listeningAudio: u })} />}
        {uploading && prog && <UploadProgress p={prog.p} name={prog.name} />}
        {err && <p role="alert" className="mt-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm font-semibold leading-relaxed text-red-700">{err}</p>}
      </Field>
      <PickMany label="Reading matnlari" hint="Haqiqiy imtihonda 3 ta, jami 60 daqiqa. Bosilgan tartibda Passage 1, 2, 3 bo'ladi." options={of("reading")} value={f.reading} onChange={(reading) => set({ ...f, reading })} max={3} />
      <PickOne label="Writing Task 1" options={of("writing")} value={f.writing1} onChange={(writing1) => set({ ...f, writing1 })} />
      <PickOne label="Writing Task 2" options={of("writing")} value={f.writing2} onChange={(writing2) => set({ ...f, writing2 })} />
      <PickOne label="Speaking" hint="AI ovozli javoblarni tinglab baholaydi." options={of("speaking")} value={f.speaking} onChange={(speaking) => set({ ...f, speaking })} />
    </>
  );
}

function SatMockFields({ f, set }: { f: SatMockForm; set: (f: SatMockForm) => void }) {
  const tests = useMyTests();
  if (!tests) return <Loader2 className="h-5 w-5 animate-spin text-ink-500" />;
  const of = (k: CustomKind) => tests.filter((t) => t.kind === k);
  const has = new Set(tests.map((t) => t.id));
  const dangling = f.rw.filter((i) => !has.has(i)).length + f.math.filter((i) => !has.has(i)).length;
  return (
    <>
      <p className="rounded-2xl bg-ink-100 px-4 py-3 text-xs leading-relaxed text-ink-700">
        To&apos;liq SAT mock siz qo&apos;shgan testlardan yig&apos;iladi: har bir test bitta modul bo&apos;ladi (R&amp;W — 32 daqiqa, Math — 35 daqiqa), bo&apos;limlar orasida 10 daqiqa tanaffus. Oxirida 400–1600 oralig&apos;ida taxminiy ball chiqadi.
      </p>
      {dangling > 0 && (
        <p className="rounded-2xl bg-amber-500/15 px-4 py-3 text-sm font-semibold leading-relaxed text-amber-800">
          {dangling} ta tanlangan modul bazada topilmadi (o&apos;chirilgan) — saqlashda ular ro&apos;yxatdan olib tashlanadi. Qayta import qilib, pastdan qayta tanlang.
        </p>
      )}
      <PickMany label="Reading & Writing modullari *" hint="Haqiqiy imtihonda 2 ta, har birida 27 savol." options={of("sat-rw")} value={f.rw} onChange={(rw) => set({ ...f, rw })} max={2} />
      <PickMany label="Math modullari *" hint="Haqiqiy imtihonda 2 ta, har birida 22 savol." options={of("sat-math")} value={f.math} onChange={(math) => set({ ...f, math })} max={2} />
    </>
  );
}

// ---------------- Savollar guruhlari (Reading / Listening) ----------------

function Groups({ skill, groups, set }: { skill: "reading" | "listening"; groups: GroupForm[]; set: (g: GroupForm[]) => void }) {
  const types = (Object.keys(TYPE_META) as GroupType[]).filter((t) => TYPE_META[t].skills.includes(skill));
  const [add, setAdd] = useState<GroupType>(types[0]);
  const upd = (i: number, g: GroupForm) => set(groups.map((x, k) => (k === i ? g : x)));
  // Har bir guruhning birinchi savol raqami
  const starts = groups.map((_, i) => 1 + groups.slice(0, i).reduce((a, x) => a + x.questions.length, 0));

  return (
    <div className="space-y-4">
      <AnswerKeyImport groups={groups} set={set} />
      {groups.map((g, gi) => {
        return <GroupEditor key={gi} n={gi + 1} from={starts[gi]} g={g} set={(x) => upd(gi, x)} remove={groups.length > 1 ? () => set(groups.filter((_, k) => k !== gi)) : undefined} />;
      })}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <span className="text-sm font-bold">Yana savollar guruhi:</span>
        <select value={add} onChange={(e) => setAdd(e.target.value as GroupType)} className="input w-auto py-2">
          {types.map((t) => (
            <option key={t} value={t}>{TYPE_META[t].label}</option>
          ))}
        </select>
        <button type="button" onClick={() => set([...groups, emptyGroup(add)])} className="btn-secondary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Guruh qo&apos;shish
        </button>
      </div>
    </div>
  );
}

/** Javoblar kaliti: matnni qo'yish yoki fayl yuklash orqali hamma savollarning to'g'ri javobini birdaniga kiritish */
function AnswerKeyImport({ groups, set }: { groups: GroupForm[]; set: (g: GroupForm[]) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [start, setStart] = useState(1);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reading, setReading] = useState(false);
  const total = groups.reduce((n, g) => n + g.questions.length, 0);

  /** PDF: fayl yopiq saqlash joyiga yuklanadi, AI undan kalitni o'qiydi (skanerlangan PDF ham bo'ladi), so'ng fayl o'chiriladi */
  async function readPdf(f: File) {
    if (f.size > 15 * 1024 * 1024) return setMsg({ ok: false, text: "PDF juda katta (15 MB dan oshmasin). Faqat javoblar sahifasini alohida PDF qilib yuklang." });
    setReading(true);
    setMsg(null);
    const path = `keys/${crypto.randomUUID()}.pdf`;
    const store = supabase().storage.from("imports");
    try {
      const up = await store.upload(path, f, { contentType: "application/pdf" });
      if (up.error) throw new Error("PDF yuklanmadi. Fayl PDF ekanini tekshiring.");
      const res = await aiFetch("/api/ai/answer-key", { path });
      const j = (await res.json().catch(() => ({}))) as { error?: string; found?: boolean; answers?: { n: number; answer: string }[] };
      if (!res.ok) throw new Error(j.error ?? "PDF'ni o'qib bo'lmadi.");
      if (!j.found || !j.answers?.length) throw new Error("Bu PDF'da javoblar kaliti topilmadi.");
      setText(j.answers.map((a) => `${a.n}. ${a.answer}`).join("\n"));
      // Kalit 11 yoki 21 dan boshlansa (Part 2, Passage 2...), boshlang'ich raqam o'zi qo'yiladi
      const first = j.answers[0].n;
      if (first > 1 && j.answers.length <= total + 2) setStart(first);
      setMsg({ ok: true, text: `PDF'dan ${j.answers.length} ta javob o'qildi. Ro'yxatni ko'zdan kechiring, keyin "Javoblarni qo'yish"ni bosing.` });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "PDF'ni o'qib bo'lmadi." });
    } finally {
      void store.remove([path]);
      setReading(false);
    }
  }
  const key = parseAnswerKey(text);

  function apply() {
    const res = applyAnswerKey(groups, key, start);
    if (!res.applied) return setMsg({ ok: false, text: `Hech bir javob mos kelmadi. Kalitdagi raqamlar ${start}–${start + total - 1} oralig'ida bo'lishi kerak.` });
    set(res.groups);
    const notes = [
      res.missing.length ? `kalitda yo'q: ${res.missing.join(", ")}` : "",
      res.invalid.length ? `turi mos kelmadi (variantlar ichida yo'q): ${res.invalid.join(", ")}` : "",
    ].filter(Boolean);
    setMsg({ ok: !notes.length, text: `${res.applied} / ${total} ta savolga javob qo'yildi.${notes.length ? ` Qo'lda tekshiring — ${notes.join("; ")}.` : ""}` });
  }

  return (
    <div className="card p-5 sm:p-6">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <div>
          <div className="eyebrow track-eyebrow">Tezkor kiritish</div>
          <h3 className="plain-heading mt-1 text-xl">Javoblar kalitini yuklash</h3>
          <p className="mt-1 text-sm text-ink-600">Hamma savolning to&apos;g&apos;ri javobini bittalab emas, ro&apos;yxat bilan kiriting.</p>
        </div>
        <span className="btn-secondary btn-sm shrink-0">{open ? "Yopish" : "Ochish"}</span>
      </button>
      {open && (
        <div className="mt-4 space-y-3">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setMsg(null);
            }}
            rows={7}
            spellCheck={false}
            placeholder={"1. sawdust\n2. TRUE\n3. B\n4. colour / color\n5. NOT GIVEN\n6. iv"}
            className="input resize-y font-mono text-sm"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn-secondary btn-sm cursor-pointer">
              {reading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} {reading ? "PDF o'qilmoqda…" : "Fayldan (PDF, .txt, .csv)"}
              <input
                type="file"
                accept=".pdf,application/pdf,.txt,.csv,.tsv,.md,text/plain,text/csv"
                className="hidden"
                disabled={reading}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) return void readPdf(f);
                  if (f.size > 200_000) return setMsg({ ok: false, text: "Fayl juda katta. Javoblar kaliti oddiy matn fayli bo'lishi kerak." });
                  setText(await f.text());
                  setMsg(null);
                }}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              Birinchi savol raqami
              <input type="number" min={1} max={200} value={start} onChange={(e) => setStart(Math.max(1, Number(e.target.value) || 1))} className="input h-9 w-20 py-1 text-sm" />
            </label>
            <span className="text-sm text-ink-600">
              Kalitda <b>{key.size}</b> ta javob topildi · testda <b>{total}</b> ta savol
            </span>
            <button type="button" disabled={!key.size} onClick={apply} className="btn-primary btn-sm ml-auto disabled:opacity-50">
              Javoblarni qo&apos;yish
            </button>
          </div>
          <p className="text-xs leading-relaxed text-ink-500">
            Har javob yangi satrda: <b>raqam</b> va <b>javob</b> (1. sawdust, 2) TRUE, 3 - B). T/F/NG va Y/N/NG qisqartmalari tushuniladi. Bir nechta to&apos;g&apos;ri yozilish bo&apos;lsa &quot; / &quot; bilan ajrating.
            Listening Part 2 kabi qismlarda &quot;Birinchi savol raqami&quot;ni 11 qilib qo&apos;ying. Avval savollar va variantlarni kiriting, keyin kalitni qo&apos;llang.
            PDF yuklasangiz (skanerlangan bo&apos;lsa ham), AI undan javoblarni o&apos;qib shu maydonga yozadi — qo&apos;llashdan oldin tekshirib chiqing.
          </p>
          {msg && <p role="status" className={cn("rounded-xl px-3 py-2 text-sm font-semibold", msg.ok ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/15 text-amber-800")}>{msg.text}</p>}
        </div>
      )}
    </div>
  );
}

function GroupEditor({ n, from, g, set, remove }: { n: number; from: number; g: GroupForm; set: (g: GroupForm) => void; remove?: () => void }) {
  const meta = TYPE_META[g.type];
  const shared = meta.mode === "shared" ? sharedOptions(g) : [];
  const updQ = (i: number, q: QForm) => set({ ...g, questions: g.questions.map((x, k) => (k === i ? q : x)) });
  const isTable = g.type === "table-completion";
  const table = isTable ? parseTable(g.table) : null;
  /** Jadval matni o'zgarganda savollar soni bo'sh joylar soniga moslanadi (mavjud javoblar saqlanadi) */
  const setTable = (text: string) => {
    const blanks = tableBlanks(text);
    const qs = blanks > 0 ? Array.from({ length: blanks }, (_, i) => g.questions[i] ?? emptyQ()) : g.questions;
    set({ ...g, table: text, questions: qs });
  };

  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="eyebrow track-eyebrow">{n}-guruh</div>
          <h3 className="plain-heading mt-1 text-xl">{meta.label}</h3>
        </div>
        {remove && (
          <button type="button" onClick={remove} className="btn-ghost btn-sm text-red-600">
            <Trash2 className="h-3.5 w-3.5" /> Guruhni o&apos;chirish
          </button>
        )}
      </div>

      <Field label="Ko'rsatma" hint="O'quvchi savollar ustida ko'radigan matn. Savol raqamlari o'zi qo'shiladi.">
        <textarea value={g.instructions} onChange={(e) => set({ ...g, instructions: e.target.value })} rows={2} className="input resize-y text-sm" />
      </Field>

      {meta.mode === "text" && (
        <Field label="Sarlavha" hint="Savollar ustida o'rtada chiqadi, masalan: Oyster Bay Sailing Club Courses (ixtiyoriy).">
          <input value={g.title ?? ""} onChange={(e) => set({ ...g, title: e.target.value })} className="input text-sm" />
        </Field>
      )}

      {isTable && (
        <>
          <Field
            label="Jadval"
            hint={'Har qator yangi satrda, kataklar " | " bilan ajratiladi. Birinchi satr — ustun nomlari. Bo\'sh joyni ____ bilan belgilang: har biri navbatdagi savol bo\'ladi. Katak ichida ro\'yxat kerak bo\'lsa, bandlarni • bilan boshlang.'}
          >
            <textarea
              value={g.table ?? ""}
              onChange={(e) => setTable(e.target.value)}
              rows={6}
              spellCheck={false}
              placeholder={"Name of course | What you learn | Cost | Other information\nTaster day | introduction to sailing | £120 if booking one place | small groups (max ____ people)\nLevel 1 | • basic theory e.g. understanding the ____ and tides • basic sailing skills including ____ information | • £200 • ____ available for club members | a ____ at the end of the course"}
              className="input resize-y font-mono text-[13px] leading-relaxed"
            />
          </Field>
          {table ? (
            <div className="overflow-x-auto rounded-2xl bg-white p-3">
              <div className="mb-2 text-xs font-bold text-ink-500">Ko&apos;rinishi (o&apos;quvchida shunday chiqadi) · {tableBlanks(g.table)} ta bo&apos;sh joy</div>
              <TablePreview table={table} from={from} />
            </div>
          ) : (
            g.table?.trim() && <p className="rounded-xl bg-amber-500/15 px-3 py-2 text-sm font-semibold text-amber-800">Jadval hali to&apos;liq emas: kamida 2 satr yozing va kataklarni &quot;|&quot; bilan ajrating.</p>
          )}
        </>
      )}

      {meta.mode === "shared" && (
        <Field
          label="Variantlar ro'yxati *"
          hint={g.type === "matching-headings" ? "Har bir sarlavha yangi qatorda. Ular i, ii, iii... deb raqamlanadi." : "Har bir variant yangi qatorda. Ular A, B, C... deb belgilanadi (masalan: paragraf harflari yoki odamlar ismi)."}
        >
          <textarea value={g.options} onChange={(e) => set({ ...g, options: e.target.value })} rows={5} className="input resize-y text-sm" placeholder={g.type === "matching-headings" ? "The origins of tea\nHow tea reached Europe\nModern production" : "Paragraph A\nParagraph B\nParagraph C"} />
        </Field>
      )}

      <div className="space-y-3">
        {g.questions.map((q, qi) => (
          <div key={qi} className="rounded-3xl bg-ink-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 text-sm font-bold text-white">{from + qi}</span>
              {table && <span className="mr-auto ml-3 text-xs font-bold text-ink-500">Jadvaldagi {qi + 1}-bo&apos;sh joy</span>}
              {g.questions.length > 1 && !table && (
                <button type="button" onClick={() => set({ ...g, questions: g.questions.filter((_, k) => k !== qi) })} className="btn-ghost btn-sm">
                  <Trash2 className="h-3.5 w-3.5" /> O&apos;chirish
                </button>
              )}
            </div>
            <div className="mt-3 space-y-3">
              {!table && (
                <Field label={meta.mode === "text" ? "Savol yoki gap *" : "Savol / tasdiq *"} hint={meta.mode === "text" ? "Bo'sh joyni ____ (to'rtta pastki chiziq) bilan belgilang." : undefined}>
                  <textarea value={q.prompt} onChange={(e) => updQ(qi, { ...q, prompt: e.target.value })} rows={2} className="input resize-y text-sm" />
                </Field>
              )}

              {meta.mode === "mcq" && (
                <Field label="Variantlar *" hint="Har bir variant yangi qatorda. Ular A, B, C, D deb belgilanadi.">
                  <textarea value={q.options} onChange={(e) => updQ(qi, { ...q, options: e.target.value })} rows={4} className="input resize-y text-sm" />
                </Field>
              )}

              {meta.mode === "text" ? (
                <Field label="To'g'ri javob *" hint={'Bir nechta to\'g\'ri yozilish bo\'lsa, " / " bilan ajrating: colour / color'}>
                  <input value={q.answer} onChange={(e) => updQ(qi, { ...q, answer: e.target.value })} className="input text-sm" />
                </Field>
              ) : (
                <Field label="To'g'ri javob *" group>
                  <div className="flex flex-wrap gap-1.5">
                    {(meta.mode === "fixed" ? meta.fixed!.map((v) => ({ value: v, label: v })) : meta.mode === "mcq" ? mcqOptions(q).map((o) => ({ value: o.value, label: o.value })) : shared.map((o) => ({ value: o.value, label: o.value }))).map((o) => (
                      <button key={o.value} type="button" onClick={() => updQ(qi, { ...q, answer: o.value })} className={cn("rounded-full px-4 py-2 text-xs font-bold transition-colors", q.answer === o.value ? "bg-emerald-500 text-white" : "bg-white text-ink-700 hover:text-ink-900")}>
                        {o.label}
                      </button>
                    ))}
                    {meta.mode !== "fixed" && (meta.mode === "mcq" ? mcqOptions(q) : shared).length === 0 && <span className="text-xs text-ink-500">Avval variantlarni yozing.</span>}
                  </div>
                </Field>
              )}

              <Field label="Izoh" hint="Nega shu javob to'g'ri — o'quvchi tekshirgandan so'ng ko'radi (ixtiyoriy).">
                <textarea value={q.explanation} onChange={(e) => updQ(qi, { ...q, explanation: e.target.value })} rows={2} className="input resize-y text-sm" />
              </Field>
              <Field label="Matndagi dalil" hint="Javob chiqqan gapni matndan aynan nusxalab qo'ying — natijada matnda sariq bilan belgilanadi (ixtiyoriy).">
                <input value={q.evidence} onChange={(e) => updQ(qi, { ...q, evidence: e.target.value })} className="input text-sm" />
              </Field>
            </div>
          </div>
        ))}
      </div>
      {table ? (
        <p className="text-xs text-ink-500">Savollar soni jadvaldagi bo&apos;sh joylar (____) soniga qarab o&apos;zi o&apos;zgaradi.</p>
      ) : (
        <button type="button" onClick={() => set({ ...g, questions: [...g.questions, emptyQ()] })} className="btn-secondary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Savol qo&apos;shish
        </button>
      )}
    </div>
  );
}

/** Admin uchun jadvalning sodda ko'rinishi: bo'sh joylar o'rnida savol raqami */
function TablePreview({ table, from }: { table: { head: string[]; rows: string[][] }; from: number }) {
  let k = 0;
  const fill = (text: string) =>
    text.split(/_{3,}/).flatMap((part, i, arr) =>
      i === arr.length - 1
        ? [<span key={`t${i}`}>{part}</span>]
        : [<span key={`t${i}`}>{part}</span>, <span key={`g${i}`} className="mx-1 inline-block min-w-14 rounded border border-ink-400 px-2 text-center text-xs font-bold text-ink-600">{from + k++}</span>],
    );
  return (
    <table className="w-full border-collapse text-sm text-ink-900">
      <thead>
        <tr>
          {table.head.map((h, i) => (
            <th key={i} className="border border-ink-400 px-2 py-1.5 text-center font-bold">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, ri) => (
          <tr key={ri}>
            {row.map((c, ci) => (
              <td key={ci} className="border border-ink-400 px-2 py-1.5 align-top leading-7">
                {c.includes("•") ? (
                  <ul className="list-disc pl-4">
                    {c.split("•").map((x) => x.trim()).filter(Boolean).map((it, i) => (
                      <li key={i}>{fill(it)}</li>
                    ))}
                  </ul>
                ) : (
                  fill(c)
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---------------- SAT ----------------

const RW_DOMAINS = ["information-ideas", "craft-structure", "expression-ideas", "conventions"];
const MATH_DOMAINS = ["algebra", "advanced-math", "data-analysis", "geometry-trig"];

function SatFields({ kind, f, set }: { kind: "sat-rw" | "sat-math"; f: SatForm; set: (f: SatForm) => void }) {
  const math = kind === "sat-math";
  const updQ = (i: number, q: SatQForm) => set({ ...f, questions: f.questions.map((x, k) => (k === i ? q : x)) });
  return (
    <div className="space-y-4">
      <div className="card p-5 sm:p-6">
        <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          Yo&apos;nalish
          <select value={f.domain} onChange={(e) => set({ ...f, domain: e.target.value as SatForm["domain"] })} className="input w-auto py-1.5">
            {(math ? MATH_DOMAINS : RW_DOMAINS).map((d) => (
              <option key={d} value={d}>{SAT_DOMAIN_LABELS[d]}</option>
            ))}
          </select>
        </label>
        {math && <p className="mt-3 text-xs leading-relaxed text-ink-500">Formulalarni dollar belgilari orasida LaTeX bilan yozing: $x^2 - 7x + 10 = 0$, $\frac{"{3}{4}"}$.</p>}
      </div>

      {f.questions.map((q, qi) => (
        <div key={qi} className="card space-y-3 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 text-sm font-bold text-white">{qi + 1}</span>
            {f.questions.length > 1 && (
              <button type="button" onClick={() => set({ ...f, questions: f.questions.filter((_, k) => k !== qi) })} className="btn-ghost btn-sm">
                <Trash2 className="h-3.5 w-3.5" /> O&apos;chirish
              </button>
            )}
          </div>
          <Field label={math ? "Masala sharti (ixtiyoriy)" : "Matn (ixtiyoriy)"} hint={math ? undefined : "Bo'sh joy uchun ______ (oltita pastki chiziq) yozing."}>
            <textarea value={q.passage} onChange={(e) => updQ(qi, { ...q, passage: e.target.value })} rows={math ? 2 : 5} className="input resize-y text-sm leading-relaxed" />
          </Field>
          <Field label="Savol *">
            <textarea value={q.prompt} onChange={(e) => updQ(qi, { ...q, prompt: e.target.value })} rows={2} className="input resize-y text-sm" />
          </Field>
          {math && (
            <div className="flex rounded-full bg-ink-100 p-1 text-xs font-bold">
              {(["choice", "text"] as const).map((k) => (
                <button key={k} type="button" onClick={() => updQ(qi, { ...q, kind: k, answer: k === "choice" ? "A" : "" })} className={cn("flex-1 rounded-full px-4 py-2", q.kind === k ? "bg-ink-900 text-white" : "text-ink-600")}>
                  {k === "choice" ? "4 ta variant" : "Javob yoziladi"}
                </button>
              ))}
            </div>
          )}
          {q.kind === "choice" ? (
            <div>
              <span className="text-xs font-bold text-ink-700">Variantlar * — to&apos;g&apos;risining harfini bosing</span>
              <div className="mt-1.5 space-y-1.5">
                {(["A", "B", "C", "D"] as const).map((l, k) => (
                  <div key={l} className="flex items-center gap-2">
                    <button type="button" onClick={() => updQ(qi, { ...q, answer: l })} title="To'g'ri javob" className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors", q.answer === l ? "bg-emerald-500 text-white" : "bg-ink-100 text-ink-700")}>
                      {l}
                    </button>
                    <input value={q.options[k]} onChange={(e) => updQ(qi, { ...q, options: q.options.map((o, j) => (j === k ? e.target.value : o)) as SatQForm["options"] })} className="input text-sm" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Field label="To'g'ri javob *" hint={'Bir nechta to\'g\'ri yozilish bo\'lsa, | belgisi bilan ajrating: 0.75 | 3/4'}>
              <input value={q.answer} onChange={(e) => updQ(qi, { ...q, answer: e.target.value })} placeholder="12" className="input text-sm" />
            </Field>
          )}
          <Field label="Yechim / izoh" hint="O'quvchi tekshirgandan so'ng ko'radi (ixtiyoriy).">
            <textarea value={q.explanation} onChange={(e) => updQ(qi, { ...q, explanation: e.target.value })} rows={2} className="input resize-y text-sm" />
          </Field>
          <label className="flex items-center gap-2 text-sm font-semibold">
            Qiyinlik
            <select value={q.difficulty} onChange={(e) => updQ(qi, { ...q, difficulty: Number(e.target.value) as 1 | 2 | 3 })} className="input w-auto py-1.5">
              <option value={1}>Oson</option>
              <option value={2}>O&apos;rta</option>
              <option value={3}>Qiyin</option>
            </select>
          </label>
        </div>
      ))}
      <button type="button" onClick={() => set({ ...f, questions: [...f.questions, emptySatQ()] })} className="btn-secondary">
        <Plus className="h-4 w-4" /> Savol qo&apos;shish
      </button>
    </div>
  );
}
