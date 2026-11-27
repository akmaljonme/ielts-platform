import { cn, fmtDate } from "@/lib/utils";

/** Progress halqasi. value va max bir xil birlikda. */
export function Ring({
  value, max, min = 0, size = 168, stroke = 12, color = "#f2bb05", children, markAt,
}: {
  value: number | null;
  max: number;
  min?: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
  /** Maqsad belgisi (shu qiymatda kichik nuqta) */
  markAt?: number;
}) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const pct = value === null ? 0 : Math.min(Math.max((value - min) / (max - min), 0), 1);
  const angle = markAt !== undefined ? ((markAt - min) / (max - min)) * 2 * Math.PI - Math.PI / 2 : null;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - pct)}
          className="draw"
          style={{ "--len": len, filter: `drop-shadow(0 0 10px ${color}99)` } as React.CSSProperties}
        />
      </svg>
      {angle !== null && (
        <span
          className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-900 bg-white"
          style={{ left: size / 2 + r * Math.cos(angle), top: size / 2 + r * Math.sin(angle) }}
          title="Maqsad"
        />
      )}
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

/** Kichik chiziqli grafik (oxirgi natijalar). */
export function Sparkline({ values, color = "#f5f7f7", height = 36, className }: { values: number[]; color?: string; height?: number; className?: string }) {
  if (values.length < 2)
    return (
      <div className={cn("flex items-center", className)} style={{ height }}>
        <div className="h-px w-full border-t border-dashed border-ink-900/20" />
      </div>
    );
  const W = 120;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, height - 4 - ((v - min) / span) * (height - 8)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const id = `sp-${color.replace("#", "")}`;
  return (
    <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className={cn("w-full overflow-visible", className)} style={{ height }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${W},${height} L0,${height} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Faollik xaritasi: oxirgi N hafta, har katak — bir kun. */
export function Heatmap({ counts, weeks = 16, now }: { counts: Record<string, number>; weeks?: number; now: number }) {
  if (!now) return <div className="h-[104px]" />;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  // Dushanbadan boshlanadigan hafta
  const dow = (today.getDay() + 6) % 7;
  const start = new Date(today);
  start.setDate(today.getDate() - dow - (weeks - 1) * 7);
  const cols: { key: string; n: number; future: boolean }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(start);
      day.setDate(start.getDate() + w * 7 + d);
      const key = day.toDateString();
      col.push({ key, n: counts[key] ?? 0, future: day > today });
    }
    cols.push(col);
  }
  const shade = (n: number) => (n === 0 ? "rgba(255,255,255,0.07)" : n === 1 ? "rgba(242,187,5,0.4)" : n === 2 ? "rgba(242,187,5,0.7)" : "#f2bb05");
  return (
    <div className="flex gap-[5px]">
      <div className="mr-1 flex flex-col justify-between py-0.5 text-[10px] text-ink-500">
        <span>Du</span>
        <span>Pa</span>
        <span>Ya</span>
      </div>
      {cols.map((col, i) => (
        <div key={i} className="flex flex-1 flex-col gap-[5px]">
          {col.map((c) => (
            <span
              key={c.key}
              title={`${fmtDate(c.key)}: ${c.n} ta mashq`}
              className="aspect-square w-full rounded-[4px]"
              style={{ background: c.future ? "transparent" : shade(c.n), boxShadow: c.n >= 3 ? "0 0 8px rgba(242,187,5,0.6)" : undefined }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** O'sish grafigi: vaqt bo'yicha ball. */
export function TrendChart({
  points, min, max, target, color = "#f2bb05", format = (v: number) => String(v),
}: {
  points: { at: number; value: number; label?: string }[];
  min: number;
  max: number;
  target?: number;
  color?: string;
  format?: (v: number) => string;
}) {
  const W = 640, H = 240, L = 44, R = 16, T = 16, B = 30;
  const iw = W - L - R, ih = H - T - B;
  const y = (v: number) => T + ih - ((v - min) / (max - min)) * ih;
  const pad = 22; // birinchi/oxirgi nuqta o'q yozuvlariga tegmasligi uchun
  const x = (i: number) => (points.length === 1 ? L + iw / 2 : L + pad + (i / (points.length - 1)) * (iw - pad * 2));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + t * (max - min));
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.3" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
          <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8d9899">{format(t)}</text>
        </g>
      ))}
      {target !== undefined && target >= min && target <= max && (
        <g>
          <line x1={L} x2={W - R} y1={y(target)} y2={y(target)} stroke="#f5f7f7" strokeOpacity="0.5" strokeDasharray="5 5" />
          <text x={W - R} y={y(target) - 6} textAnchor="end" fontSize="11" fill="#c7cecf">Maqsad {format(target)}</text>
        </g>
      )}
      {points.length > 1 && <path d={`${d} L${x(points.length - 1)},${T + ih} L${x(0)},${T + ih} Z`} fill="url(#trend-fill)" />}
      {points.length > 1 && <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${color}88)` }} />}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r="5" fill="#141a1b" stroke={color} strokeWidth="2.5" />
          {(i === points.length - 1 || points.length <= 6) && (
            <text x={x(i)} y={y(p.value) - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="#f5f7f7">{format(p.value)}</text>
          )}
          {(i === 0 || i === points.length - 1 || points.length <= 6) && (
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#8d9899">
              {fmtDate(p.at)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
