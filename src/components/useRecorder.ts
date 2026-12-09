"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Mikrofondan ovoz yozish (MediaRecorder). */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startAt = useRef(0);
  const resolver = useRef<((r: { blob: Blob; durationSec: number } | null) => void) | null>(null);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - startAt.current) / 1000)), 250);
    return () => clearInterval(t);
  }, [recording]);

  useEffect(
    () => () => {
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  const start = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Past bitreyt: nutq uchun yetarli, AI tekshiruviga yuborishda fayl kichik bo'ladi.
      // Formatni o'zimiz tanlaymiz: ba'zi brauzerlar standart holda qabul qilinmaydigan
      // turda (masalan Safari "audio/mp4") yozishi mumkin.
      const mimeType = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m));
      const r = new MediaRecorder(stream, { audioBitsPerSecond: 24000, ...(mimeType ? { mimeType } : {}) });
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: r.mimeType || "audio/webm" });
        resolver.current?.({ blob, durationSec: Math.round((Date.now() - startAt.current) / 1000) });
        resolver.current = null;
      };
      rec.current = r;
      startAt.current = Date.now();
      setSeconds(0);
      r.start();
      setRecording(true);
      return true;
    } catch {
      setError("Mikrofonga ruxsat berilmadi. Brauzer sozlamalaridan mikrofonni yoqing.");
      return false;
    }
  }, []);

  const stop = useCallback(() => {
    return new Promise<{ blob: Blob; durationSec: number } | null>((resolve) => {
      if (!rec.current || rec.current.state === "inactive") return resolve(null);
      resolver.current = resolve;
      rec.current.stop();
      setRecording(false);
    });
  }, []);

  return { recording, seconds, error, start, stop };
}
