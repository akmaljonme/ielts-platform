"use client";
import { useUser } from "@/lib/account";
import { useProfile, useStore } from "@/lib/storage";
import { Container } from "../AppShell";
import { BoardTop } from "../dash/StudentBoard";
import { TeacherNotes } from "../TeacherNotes";
import { useNow } from "../useNow";
import { DashboardGoal } from "../Onboarding";
import { Learning } from "./Learning";
import type { Exercise } from "@/lib/learning";
import { HomeHero } from "./HomeHero";
import Link from "next/link";
export function IeltsHome({ catalog }: { catalog: Exercise[] }) {
  const [profile] = useProfile(),
    user = useUser(),
    now = useNow();
  const [placed] = useStore("placement", null);
  const first =
    user &&
    !placed &&
    !user.user_metadata?.initial_placement &&
    user.user_metadata?.placement_pending !== false;
  return (
    <Container className="max-w-5xl">
      <HomeHero
        now={now}
        name={profile.name}
        away={false}
        note={`IELTS Academic · Maqsad ${profile.target}`}
      />
      {first ? <DashboardGoal /> : <Learning catalog={catalog} embedded />}
      <BoardTop exam="ielts" />
      <TeacherNotes exam="ielts" className="mb-3" />
      <div className="flex flex-wrap gap-4 py-4 font-bold">
        <Link href="/progress">Oxirgi natijalar</Link>
        <Link href="/mistakes#mistakes">Xatolar tarixi</Link>
        <Link href="/vocab">Lug‘at</Link>
        <Link href="/daily">Kunlik sinov</Link>
      </div>
    </Container>
  );
}
