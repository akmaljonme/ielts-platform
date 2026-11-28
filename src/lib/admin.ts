"use client";
import { useEffect, useState } from "react";
import { supabase, useUser } from "./account";

export type Role = "super_admin" | "sat_admin" | "ielts_admin" | "sat_teacher" | "ielts_teacher";
export const ROLE_LABEL: Record<Role | "student", string> = {
  super_admin: "Super Admin", sat_admin: "SAT Admin", ielts_admin: "IELTS Admin",
  sat_teacher: "SAT o'qituvchi", ielts_teacher: "IELTS o'qituvchi", student: "O'quvchi",
};
/** Rolga mos panel manzili (panel hali yo'q rollar uchun null) */
export const ROLE_HOME: Record<Role, string | null> = {
  super_admin: "/admin/super", sat_admin: "/admin/sat", ielts_admin: "/admin/ielts", sat_teacher: null, ielts_teacher: null,
};

/** Joriy foydalanuvchining roli: undefined — tekshirilmoqda, null — rol yo'q (oddiy o'quvchi yoki kirmagan). */
export function useRole(): Role | null | undefined {
  const user = useUser();
  const [state, setState] = useState<{ uid: string; role: Role | null } | null>(null);

  useEffect(() => {
    if (!user) return;
    let on = true;
    void supabase()
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => on && setState({ uid: user.id, role: (data?.role as Role | undefined) ?? null }));
    return () => {
      on = false;
    };
  }, [user]);

  if (user === undefined) return undefined;
  if (user === null) return null;
  return state?.uid === user.id ? state.role : undefined;
}
