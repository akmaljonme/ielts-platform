"use client";
import { useEffect, useState } from "react";
import { supabase, useUser } from "./account";

export type Role = "super_admin" | "ielts_admin" | "ielts_teacher";
export const ROLE_LABEL: Record<Role | "student", string> = {
  super_admin: "Super Admin", ielts_admin: "IELTS Admin",
  ielts_teacher: "IELTS o'qituvchi", student: "O'quvchi",
};
/** Rolga mos panel manzili */
export const ROLE_HOME: Record<Role, string | null> = {
  super_admin: "/admin/ielts", ielts_admin: "/admin/ielts", ielts_teacher: "/admin/teacher",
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
  if (state?.uid !== user.id) return undefined;
  return state.role && Object.hasOwn(ROLE_HOME, state.role) ? state.role : null;
}
