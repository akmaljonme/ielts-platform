"use client";
import { useState } from "react";
import { AlertTriangle, Check, Trash2 } from "lucide-react";
import { clearRemote, signOut, supabase, useUser } from "@/lib/account";
import Link from "next/link";
import { useProStatus } from "@/lib/pro";
import { PasswordInput } from "./PasswordInput";
import { clearAll, useAttempts, useProfile, useSatProfile, useSavedWords } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { Container, PageHeader, useExam } from "./AppShell";

export function ProfilePage() {
  const [exam] = useExam();
  const [profile, setProfile] = useProfile();
  const [sat, setSat] = useSatProfile();
  const [attempts] = useAttempts();
  const [words] = useSavedWords();
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  // Hisobni o'chirish: bazadagi delete_my_account funksiyasi hisobni va unga bog'liq hamma ma'lumotni o'chiradi
  const [delOpen, setDelOpen] = useState(false);
  const [delText, setDelText] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delErr, setDelErr] = useState<string | null>(null);
  async function deleteAccount() {
    setDelBusy(true);
    setDelErr(null);
    const { error } = await supabase().rpc("delete_my_account");
    if (error) {
      setDelBusy(false);
      return setDelErr(/staff/.test(error.message) ? "Xodim (admin yoki ustoz) hisobi bu yerdan o'chirilmaydi. Super Admin'ga murojaat qiling." : "Hisobni o'chirib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.");
    }
    // Sessiya endi yaroqsiz: brauzerdagi ma'lumot ham tozalanadi va bosh sahifaga qaytiladi
    await supabase().auth.signOut({ scope: "local" }).catch(() => {});
    clearAll();
    // To'liq qayta yuklash ataylab: xotiradagi eski hisob holati ham tozalansin
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }
  const user = useUser();
  const pro = useProStatus();
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  return (
    <Container className="max-w-4xl">
      <PageHeader eyebrow="Profil" title="Profil va sozlamalar" desc="Ismingiz, maqsadlaringiz va imtihon sanalari. Bu ma'lumotlar asosida bosh sahifa va kunlik reja moslashadi." />

      <div className="stagger grid gap-4 *:min-w-0 md:grid-cols-2">
        <div className="rounded-[28px] bg-ink-900 p-6 text-white md:col-span-2">
          <div className="eyebrow text-amber-400">Hisob</div>
          {user ? (
            <div className="mt-3 flex flex-wrap items-end gap-4">
              <div className="min-w-0 flex-1">
                <div className="truncate text-lg font-semibold">{user.email}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-full bg-white/10 px-3 py-1 font-bold">ID: {pro.no ?? "…"}</span>
                  {pro.pro ? <span className="rounded-full bg-amber-500 px-3 py-1 font-bold text-ink-900">Pro</span> : <Link href="/pro" className="font-bold text-amber-400 underline underline-offset-4">Pro olish</Link>}
                </div>
                <p className="mt-1 text-sm text-white/60">Natijalaringiz hisobingizda saqlanadi va boshqa qurilmada ham ko&apos;rinadi.</p>
                <form
                  className="mt-4 flex flex-wrap gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const { error } = await supabase().auth.updateUser({ password: pw });
                    setPwMsg(error ? "Parol o'zgarmadi. Kamida 6 ta belgi kiriting." : "Parol yangilandi.");
                    if (!error) setPw("");
                  }}
                >
                  <div className="w-56"><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} minLength={6} required placeholder="Yangi parol" autoComplete="new-password" className="text-ink-900" /></div>
                  <button className="btn btn-sm bg-white text-ink-900 hover:bg-amber-400">Parolni o&apos;zgartirish</button>
                </form>
                {pwMsg && <p className="mt-2 text-sm text-white/70">{pwMsg}</p>}
              </div>
              <button onClick={() => void signOut()} className="btn btn-sm bg-amber-500 text-white hover:bg-red-400">Chiqish</button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <p className="min-w-0 flex-1 text-sm text-white/70">Hozir natijalar faqat shu brauzerda turadi. Hisob ochsangiz, ular saqlanib qoladi, boshqa qurilmada ham ko&apos;rinadi va AI ustoz ishlaydi.</p>
              <Link href="/login" className="btn btn-sm bg-amber-500 text-ink-900 hover:bg-amber-400">Kirish yoki ro&apos;yxatdan o&apos;tish</Link>
            </div>
          )}
        </div>

        <div className="card relative overflow-hidden p-6 md:col-span-2">
          <span className="orb -right-16 -top-20 h-56 w-56 bg-brand-500/50" />
          <div className="relative flex flex-wrap items-center gap-5">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-ink-100 text-3xl font-semibold uppercase">
              {(profile.name.trim() || "O")[0]}
            </div>
            <label className="min-w-56 flex-1">
              <span className="eyebrow text-ink-500">Ismingiz</span>
              <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value.slice(0, 40) })} placeholder="Masalan: Akmal" className="input mt-2 text-base" />
            </label>
            <div className="flex gap-6 text-center">
              <div>
                <div className="text-3xl num">{attempts.length}</div>
                <div className="text-xs text-ink-500">mashq</div>
              </div>
              <div>
                <div className="text-3xl num">{words.length}</div>
                <div className="text-xs text-ink-500">so&apos;z</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="eyebrow text-brand-600">IELTS</div>
          <h2 className="mt-1.5 text-2xl">Maqsad va sana</h2>
          <div className="mt-5 text-sm text-ink-600">Maqsad band</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => (
              <button key={b} onClick={() => setProfile({ ...profile, target: b })} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${profile.target === b ? "bg-ink-900 text-white" : "bg-ink-900/[0.08] text-ink-700 hover:bg-ink-900/20"}`}>
                {formatBand(b)}
              </button>
            ))}
          </div>
          <label className="mt-5 block text-sm text-ink-600">
            Imtihon sanasi
            <input type="date" value={profile.examDate} onChange={(e) => setProfile({ ...profile, examDate: e.target.value })} className="input mt-2" />
          </label>
        </div>

        <div className="card p-6">
          <div className="eyebrow track-eyebrow">SAT</div>
          <h2 className="mt-1.5 text-2xl">Maqsad va sana</h2>
          <div className="mt-5 flex items-baseline justify-between text-sm text-ink-600">
            Maqsad ball <span className="text-3xl num text-ink-900">{sat.target}</span>
          </div>
          <input type="range" min={800} max={1600} step={10} value={sat.target} onChange={(e) => setSat({ ...sat, target: Number(e.target.value) })} className="mt-3 w-full accent-red-500" />
          <div className="flex justify-between text-xs text-ink-500">
            <span>800</span>
            <span>1600</span>
          </div>
          <label className="mt-4 block text-sm text-ink-600">
            Imtihon sanasi
            <input type="date" value={sat.examDate} onChange={(e) => setSat({ ...sat, examDate: e.target.value })} className="input mt-2" />
          </label>
        </div>

        <div className="card flex flex-wrap items-center gap-4 p-6 md:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/icons/ai-tutor.webp" alt="" className="h-16 w-16 shrink-0 object-contain" />
          <div className="min-w-0 flex-1">
            <div className="eyebrow text-ink-500">Yo&apos;riqnoma</div>
            <h2 className="mt-1 text-2xl">Platforma bilan tanishuv</h2>
            <p className="mt-1 text-sm text-ink-600">AI ustoz har bir bo&apos;lim nima uchun kerakligini qaytadan ko&apos;rsatib chiqadi.</p>
          </div>
          <Link href={`${exam === "sat" ? "/sat" : "/dashboard"}?tour=1`} className="btn-secondary">Qayta ko&apos;rish</Link>
        </div>

        <div className="card p-6 md:col-span-2">
          <div className="eyebrow text-ink-500">Ma&apos;lumotlar</div>
          <h2 className="mt-1.5 text-2xl">Saqlash va tozalash</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
            {user
              ? "Natijalar, lug'at va sozlamalar hisobingizda saqlanadi. Ovoz yozuvlari esa faqat shu brauzerda turadi."
              : "Hisobga kirmaguningizcha barcha natijalar, lug'at va ovoz yozuvlari faqat shu brauzerda saqlanadi. Boshqa qurilmada yoki brauzer tozalanganda ular ko'rinmaydi."}
          </p>
          {cleared ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-700">
              <Check className="h-4 w-4" /> Ma&apos;lumotlar tozalandi
            </div>
          ) : confirm ? (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
              <span className="flex-1 text-sm">Barcha natijalar, saqlangan so&apos;zlar va sozlamalar o&apos;chadi{user ? " — hisobingizdan ham" : ""}. Buni qaytarib bo&apos;lmaydi.</span>
              <button onClick={() => setConfirm(false)} className="btn-secondary btn-sm">Bekor qilish</button>
              <button
                onClick={() => {
                  void clearRemote();
                  clearAll();
                  setConfirm(false);
                  setCleared(true);
                }}
                className="btn btn-sm bg-red-500 text-white hover:bg-red-600"
              >
                Ha, o&apos;chirish
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirm(true)} className="btn-secondary mt-5">
              <Trash2 className="h-4 w-4" /> Barcha ma&apos;lumotni tozalash
            </button>
          )}
        </div>

        {user && (
          <div className="card p-6 md:col-span-2">
            <div className="eyebrow track-eyebrow">Xavfli amal</div>
            <h2 className="mt-1.5 text-2xl">Hisobni o&apos;chirish</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
              Hisobingiz, barcha natijalar, saqlangan so&apos;zlar, ID raqamingiz va Pro obunangiz butunlay o&apos;chiriladi. Buni qaytarib bo&apos;lmaydi; shu email bilan keyin qaytadan ro&apos;yxatdan o&apos;tish mumkin.
            </p>
            {!delOpen ? (
              <button onClick={() => setDelOpen(true)} className="btn-secondary mt-5 text-red-600">
                <Trash2 className="h-4 w-4" /> Hisobni o&apos;chirish
              </button>
            ) : (
              <div className="mt-5 rounded-2xl border border-red-500/40 bg-red-500/10 p-4">
                <label className="block text-sm font-semibold">
                  Tasdiqlash uchun <b>O&apos;CHIRISH</b> deb yozing
                  <input value={delText} onChange={(e) => setDelText(e.target.value)} autoComplete="off" className="input mt-2 max-w-xs" />
                </label>
                {delErr && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{delErr}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => { setDelOpen(false); setDelText(""); setDelErr(null); }} className="btn-secondary btn-sm">Bekor qilish</button>
                  <button disabled={delBusy || delText.trim().toUpperCase().replace(/[‘’`ʻ]/g, "'") !== "O'CHIRISH"} onClick={() => void deleteAccount()} className="btn btn-sm text-white disabled:opacity-50" style={{ backgroundColor: "#dc2626" }}>
                    {delBusy ? "O'chirilmoqda…" : "Hisobimni butunlay o'chirish"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}
