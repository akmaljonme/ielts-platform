"use client";
import { useStore } from "@/lib/storage";
export function Celebrate({ title }: { title: string }) {
  const [sound, toggle] = useStore("studySound", false);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-orange-500/10 p-6 text-center">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          aria-hidden
          className="absolute top-0 h-3 w-1.5 motion-safe:animate-bounce"
          style={{
            left: i * 4 + "%",
            background: ["#fa633c", "#1eb598", "#e9aa1c"][i % 3],
            animationDelay: (i % 5) * 0.13 + "s",
          }}
        />
      ))}
      <h2 className="my-3 text-2xl font-bold">{title}</h2>
      <button
        className="text-sm"
        aria-pressed={sound}
        onClick={() => {
          toggle(!sound);
          if (!sound) chime();
        }}
      >
        Tabrik ovozi · {sound ? "Yoqilgan" : "O‘chiq"}
      </button>
    </div>
  );
}
export function chime() {
  if (!window.AudioContext) return;
  const c = new AudioContext(),
    o = c.createOscillator(),
    g = c.createGain();
  o.frequency.value = 760;
  g.gain.value = 0.09;
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4);
  o.connect(g).connect(c.destination);
  o.onended = () => void c.close();
  o.start();
  o.stop(c.currentTime + 0.4);
}
