// To'liq mock imtihon oqimi: bo'limlar ketma-ket, to'xtovsiz ochiladi (Listening -> Reading -> Writing).
// Keyingi bo'lim manzili havolaning o'zida (?exam=1&next=...) olib yuriladi, shuning uchun
// tayyor testlar ham, ustoz qo'shgan mock ham bir xil ishlaydi.

/** `hrefs` — bo'limlar tartibi; `final` — hammasi tugagach ochiladigan sahifa (natijalar). */
export function buildFlow(hrefs: string[], final: string): string {
  let next = final;
  for (let i = hrefs.length - 1; i >= 0; i--) {
    const u = hrefs[i];
    next = `${u}${u.includes("?") ? "&" : "?"}exam=1&next=${encodeURIComponent(next)}`;
  }
  return next;
}

export interface Flow {
  /** Bo'lim tanlovsiz, to'g'ridan-to'g'ri imtihon rejimida ochiladi */
  auto: boolean;
  /** Keyingi bo'lim yoki natijalar sahifasi (faqat sayt ichidagi manzil) */
  next: string | null;
  /** Keyingi bo'lim nomi (tugmada ko'rsatish uchun); natijalar bo'lsa null */
  nextLabel: string | null;
}

/** Brauzerdagi manzildan o'qiladi. Faqat klientda chaqiring (useState boshlang'ich qiymati sifatida). */
export function readFlow(): Flow {
  if (typeof window === "undefined") return { auto: false, next: null, nextLabel: null };
  const q = new URLSearchParams(window.location.search);
  const auto = q.get("exam") === "1";
  let next: string | null = null;
  const n = q.get("next");
  if (n && n.startsWith("/") && !n.includes("\\")) {
    try {
      const u = new URL(n, window.location.origin);
      if (u.origin === window.location.origin) next = u.pathname + u.search;
    } catch {}
  }
  if (next && /^(?:\/(?:writing|speaking)\b|\/custom\?[^#]*?\bpart=(?:writing|speaking|w1|w2)\b)/.test(next)) next = "/mocks";
  const head = next?.split("&next=")[0] ?? "";
  const nextLabel = !next || !/[?&]exam=1/.test(head)
    ? null
    : /part=listening|\/listening\//.test(head)
      ? "Listening"
      : /part=reading|\/reading\//.test(head)
        ? "Reading"
        : /part=w(riting|1|2)\b|\/writing\//.test(head)
          ? "Writing"
          : "Keyingi bo'lim";
  return { auto, next, nextLabel };
}
