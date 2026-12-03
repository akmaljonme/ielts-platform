import type { ChartData } from "@/content/types";

// Palitra: ko'k, qizil, sariq, siyoh + neytral tuslar
const COLORS = ["#0f7b6c", "#6fc9bb", "#3bb5a3", "var(--color-ink-900)", "var(--color-ink-400)", "#0c6457", "#c2410c"];

/** Writing Task 1 uchun sodda SVG grafiklar (line / bar / pie / table). */
export function Chart({ data }: { data: ChartData }) {
  return (
    <figure className="card p-4">
      <figcaption className="mb-3 text-center text-sm font-semibold text-ink-800">
        {data.title}
        {data.unit ? <span className="font-normal text-ink-500"> ({data.unit})</span> : null}
      </figcaption>
      {data.kind === "table" ? <TableView data={data} /> : data.kind === "pie" ? <Pie data={data} /> : <XY data={data} />}
    </figure>
  );
}

function niceMax(v: number) {
  const p = Math.pow(10, Math.floor(Math.log10(v || 1)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function XY({ data }: { data: ChartData }) {
  const W = 560, H = 300, L = 48, R = 12, T = 10, B = 36;
  const max = niceMax(Math.max(...data.series.flatMap((s) => s.values)));
  const iw = W - L - R, ih = H - T - B;
  const y = (v: number) => T + ih - (v / max) * ih;
  const n = data.labels.length;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const band = iw / n;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--color-ink-200)" />
            <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-500)">
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </text>
          </g>
        ))}
        {data.labels.map((l, i) => (
          <text key={l} x={L + band * i + band / 2} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--color-ink-700)">
            {l}
          </text>
        ))}
        {data.kind === "bar"
          ? data.series.map((s, si) => {
              const bw = (band * 0.7) / data.series.length;
              return s.values.map((v, i) => (
                <rect key={`${si}-${i}`} x={L + band * i + band * 0.15 + bw * si} y={y(v)} width={bw - 2} height={T + ih - y(v)} fill={COLORS[si % COLORS.length]} rx="2" />
              ));
            })
          : data.series.map((s, si) => (
              <g key={s.name}>
                <polyline
                  fill="none"
                  stroke={COLORS[si % COLORS.length]}
                  strokeWidth="2.5"
                  points={s.values.map((v, i) => `${L + band * i + band / 2},${y(v)}`).join(" ")}
                />
                {s.values.map((v, i) => (
                  <circle key={i} cx={L + band * i + band / 2} cy={y(v)} r="3.5" fill="var(--surface)" stroke={COLORS[si % COLORS.length]} strokeWidth="2" />
                ))}
              </g>
            ))}
      </svg>
      <Legend names={data.series.map((s) => s.name)} />
    </>
  );
}

function Pie({ data }: { data: ChartData }) {
  const vals = data.series[0].values;
  const total = vals.reduce((a, b) => a + b, 0);
  const starts = vals.map((_, i) => vals.slice(0, i).reduce((a, b) => a + b, 0));
  const R = 90, C = 110;
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 220 220" className="w-52">
        {vals.map((v, i) => {
          const a0 = (starts[i] / total) * Math.PI * 2 - Math.PI / 2;
          const a1 = ((starts[i] + v) / total) * Math.PI * 2 - Math.PI / 2;
          const large = a1 - a0 > Math.PI ? 1 : 0;
          const mid = (a0 + a1) / 2;
          return (
            <g key={i}>
              <path
                d={`M${C},${C} L${C + R * Math.cos(a0)},${C + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${C + R * Math.cos(a1)},${C + R * Math.sin(a1)} Z`}
                fill={COLORS[i % COLORS.length]}
                stroke="var(--surface)"
                strokeWidth="2"
              />
              {v / total > 0.05 && (
                <text x={C + R * 0.62 * Math.cos(mid)} y={C + R * 0.62 * Math.sin(mid) + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={COLORS[i % COLORS.length] === "var(--color-ink-900)" ? "var(--surface)" : "var(--color-ink-900)"}>
                  {v}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <Legend names={data.labels.map((l, i) => `${l} — ${vals[i]}%`)} vertical />
    </div>
  );
}

function Legend({ names, vertical }: { names: string[]; vertical?: boolean }) {
  return (
    <div className={vertical ? "space-y-1.5" : "mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1"}>
      {names.map((n, i) => (
        <div key={n} className="flex items-center gap-1.5 text-xs text-ink-700">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
          {n}
        </div>
      ))}
    </div>
  );
}

function TableView({ data }: { data: ChartData }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border border-ink-200 bg-ink-50 px-3 py-2 text-left"></th>
            {data.labels.map((l) => (
              <th key={l} className="border border-ink-200 bg-ink-50 px-3 py-2 text-right font-semibold">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.series.map((s) => (
            <tr key={s.name}>
              <td className="border border-ink-200 px-3 py-2 font-medium">{s.name}</td>
              {s.values.map((v, i) => (
                <td key={i} className="border border-ink-200 px-3 py-2 text-right tabular-nums">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Grafik ma'lumotini AI uchun matnga aylantirish. */
export function chartToText(c: ChartData): string {
  const head = `${c.title}${c.unit ? ` (${c.unit})` : ""} — ${c.kind} chart`;
  if (c.kind === "pie") return `${head}\n${c.labels.map((l, i) => `${l}: ${c.series[0].values[i]}%`).join("\n")}`;
  return `${head}\nCategories: ${c.labels.join(" | ")}\n${c.series.map((s) => `${s.name}: ${s.values.join(" | ")}`).join("\n")}`;
}
