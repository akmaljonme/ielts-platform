"use client";
import { useAttempts, useProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, doneToday, forExam } from "@/lib/progress";
import { formatBand } from "@/lib/scoring";
import { QUESTION_TYPE_LABELS, SKILLS } from "./skills";
import { useNow } from "./useNow";
import { SimpleDash } from "./dash/Simple";
import type { PlanTask } from "./dash/blocks";

// Savol turi qaysi ko'nikmaga tegishli (zaif joy havolasi uchun)
const LISTENING_TYPES = new Set(["form-completion", "note-completion", "table-completion", "map-labelling"]);

export function Dashboard() {
  const [profile] = useProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();
  const attempts = forExam(all, "ielts");

  const lastBand = (skill: string) => attempts.find((a) => (skill === "writing" ? a.kind === "writing" : a.kind === `${skill}-mock`) && a.band)?.band ?? null;
  const bands = { reading: lastBand("reading"), listening: lastBand("listening"), writing: lastBand("writing"), speaking: null as number | null };
  const known = Object.values(bands).filter((b): b is number => b !== null);
  const avg = known.length ? Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 2) / 2 : null;
  const daysLeft = profile.examDate && now ? Math.ceil((new Date(profile.examDate).getTime() - now) / 86400000) : null;
  const due = now ? words.filter((w) => w.level < 5 && w.nextReview <= now).length : 0;
  const weak = accuracyByType(attempts).filter((w) => w.total >= 3);

  // ----- Bugungi reja -----
  const even = now ? new Date(now).getDate() % 2 === 0 : true;
  const mainSkill = even ? "reading" : "listening";
  const weakMain = weak.find((w) => LISTENING_TYPES.has(w.type) === (mainSkill === "listening") && w.pct < 0.7);
  const tasks: PlanTask[] = [
    {
      id: mainSkill,
      title: weakMain ? `${QUESTION_TYPE_LABELS[weakMain.type]} mashqi` : `${mainSkill === "reading" ? "Reading" : "Listening"}: bitta mashq yeching`,
      sub: weakMain ? `Aniqligingiz ${Math.round(weakMain.pct * 100)}% — shu turni mustahkamlang` : "Savol turi, passage yoki bo'lim — 15 daqiqa",
      href: `/${mainSkill}`,
      auto: doneToday(attempts, now, (a) => a.kind.startsWith(mainSkill)),
    },
    {
      id: "vocab",
      title: due > 0 ? `${due} ta so'zni takrorlang` : "Yangi lug'at mavzusini o'rganing",
      sub: due > 0 ? "Oraliqli takrorlash — 5 daqiqa" : "14 ta so'z, maqola va savollar",
      href: "/vocab",
    },
    even
      ? { id: "writing", title: "Bitta esse yozing", sub: "AI 4 mezon bo'yicha baholaydi", href: "/writing", auto: doneToday(attempts, now, (a) => a.kind === "writing") }
      : { id: "speaking", title: "Shadowing: bitta klip", sub: "Tinglang, takrorlang, solishtiring", href: "/speaking" },
  ];

  const DOT = { reading: "bg-brand-500", listening: "bg-red-500", writing: "bg-amber-500", speaking: "bg-ink-900" } as const;
  const HINT = {
    reading: "Oxirgi Reading mock testingiz natijasi.",
    listening: "Oxirgi Listening mock testingiz natijasi.",
    writing: "AI oxirgi essengizga qo'ygan baho.",
    speaking: "Ball qo'yilmaydi: shadowing qiling va javoblaringizni yozib oling.",
  } as const;
  const EMPTY = {
    reading: "Hali mock yechilmagan. Bitta test yechsangiz, ball shu yerda chiqadi.",
    listening: "Hali mock yechilmagan. Bitta test yechsangiz, ball shu yerda chiqadi.",
    writing: "Hali esse yozilmagan. Yozsangiz, AI baholaydi.",
    speaking: HINT.speaking,
  } as const;
  const gap = avg === null ? null : Math.max(profile.target - avg, 0);

  return (
    <SimpleDash
      exam="ielts"
      name={profile.name.trim()}
      score={avg === null ? null : formatBand(avg)}
      scoreLabel="Hozirgi darajangiz"
      scoreHelp={
        avg === null
          ? "Hali ball yo'q. Bitta test yechganingizdan so'ng darajangiz shu yerda ko'rinadi. IELTS'da ball (band) 1 dan 9 gacha bo'ladi."
          : "Bu — oxirgi natijalaringizning o'rtachasi. IELTS'da ball (band) 1 dan 9 gacha bo'ladi, 9 eng yuqorisi."
      }
      progress={avg === null ? 0 : Math.min(avg / profile.target, 1)}
      goal={[
        `Maqsad: ${formatBand(profile.target)} band`,
        ...(gap === null ? [] : [gap > 0 ? `Yana ${formatBand(gap)} band kerak` : "Maqsadga yetdingiz"]),
        ...(daysLeft !== null && daysLeft >= 0 ? [`Imtihongacha ${daysLeft} kun`] : ["Imtihon sanasi kiritilmagan"]),
      ]}
      items={(Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((k) => ({
        href: SKILLS[k].href,
        label: SKILLS[k].label,
        value: bands[k] !== null ? formatBand(bands[k]!) : null,
        hint: bands[k] !== null ? HINT[k] : EMPTY[k],
        dot: DOT[k],
      }))}
      itemsHelp="IELTS to'rt bo'limdan iborat. Quyida har biridagi oxirgi natijangiz turibdi. Katakchani bossangiz, o'sha bo'lim mashqlariga o'tasiz."
      tasks={
        avg === null
          ? [{ id: "first", title: "Birinchi testni yeching", sub: "Reading mock — hozirgi darajangizni ko'rsatadi", href: "/reading/mock/rm-1" }, ...tasks.slice(0, 2)]
          : tasks
      }
      now={now}
    />
  );
}
