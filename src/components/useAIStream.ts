"use client";
import { useCallback, useRef, useState } from "react";

/** AI matn oqimini (stream) o'qish uchun hook. */
export function useAIStream(endpoint: string) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);

  const run = useCallback(
    async (body: unknown) => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      setText("");
      setError(null);
      setLoading(true);
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: c.signal,
        });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || "AI bilan bog'lanib bo'lmadi.");
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          setText(acc);
        }
        return acc;
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError((e as Error).message);
        return "";
      } finally {
        setLoading(false);
      }
    },
    [endpoint],
  );

  const stop = useCallback(() => ctrl.current?.abort(), []);
  return { text, loading, error, run, stop, setText };
}
