"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, MapPin, TrendingUp } from "lucide-react";
import { AnimatedTabs } from "@/components/ui/tabs";

type BarPair = { label: string; a: number; b: number };
type LinePoint = { x: string; y: number };

type ParsedChart =
  | {
      kind: "multi-city";
      title: string;
      yearA: string;
      yearB: string;
      unit: string;
      cities: { name: string; rows: BarPair[] }[];
    }
  | {
      kind: "grouped-bar";
      title: string;
      yearA: string;
      yearB: string;
      unit: string;
      rows: BarPair[];
    }
  | {
      kind: "line";
      title: string;
      unit: string;
      points: LinePoint[];
    }
  | {
      kind: "map";
      title: string;
      beforeLabel: string;
      afterLabel: string;
      beforeItems: string[];
      afterItems: string[];
    };

function parseTask1(raw: string): ParsedChart | null {
  const s = raw.trim();
  if (!s) return null;

  // 1) Multi-city format: "Amsterdam (Bike 38%→44%, Public Transit 29%→31%, Car 33%→25%) | Vienna (...)"
  if (s.includes("|") && s.includes("→")) {
    const years = s.match(/\b(19|20)\d{2}\b/g) ?? ["Before", "After"];
    const yearA = years[0] ?? "Before";
    const yearB = years[1] ?? "After";
    const unit = s.includes("%") ? "%" : "";
    const parts = s.split("|");
    const cities: { name: string; rows: BarPair[] }[] = [];
    for (const part of parts) {
      const cleaned = part.includes(":") ? part.slice(part.lastIndexOf(":") + 1) : part;
      const m = cleaned.match(/([A-Za-zÀ-ỹ\s]+)\s*\(([^)]+)\)/);
      if (!m) continue;
      const name = m[1].trim();
      const rows: BarPair[] = [];
      for (const seg of m[2].split(",")) {
        const rm = seg.trim().match(/^(.+?)\s+(\d+(?:\.\d+)?)%?\s*(?:→|->|\/)\s*(\d+(?:\.\d+)?)%?$/);
        if (rm) rows.push({ label: rm[1].trim(), a: Number(rm[2]), b: Number(rm[3]) });
      }
      if (rows.length) cities.push({ name, rows });
    }
    if (cities.length) {
      const title = s.split(":")[0]?.replace(/^TASK 1 DATA\s*[—-]\s*/i, "").trim() || "Task 1 Comparison";
      return { kind: "multi-city", title, yearA, yearB, unit, cities };
    }
  }

  // 2) Key=Val grouped format: "TV: 2015=42, 2024=11. Social apps: 2015=18, 2024=54."
  const eqMatches = [...s.matchAll(/([A-Za-zÀ-ỹ0-9\s+-]{2,28}):\s*(\d{4})=(\d+(?:\.\d+)?)\s*,\s*(\d{4})=(\d+(?:\.\d+)?)/g)];
  if (eqMatches.length >= 2) {
    const rows = eqMatches.map((m) => ({
      label: m[1].replace(/^.*\.\s*/, "").trim(),
      a: Number(m[3]),
      b: Number(m[5]),
    }));
    const title = s.split(".")[0]?.trim() || "Task 1 Bar Chart";
    return {
      kind: "grouped-bar",
      title,
      yearA: eqMatches[0][2],
      yearB: eqMatches[0][4],
      unit: s.toLowerCase().includes("minute") ? " min" : s.includes("%") ? "%" : "",
      rows,
    };
  }

  // 3) Slash comparison format: "Da Nang commute % 2010/2024: bus 40/28, metro 15/37, car 45/35"
  const yearsInHeader = s.match(/\b((?:19|20)\d{2})\s*(?:\/|vs\.?|to|→|-)\s*((?:19|20)\d{2})\b/i);
  const slashRows = [...s.matchAll(/([A-Za-zÀ-ỹ][A-Za-zÀ-ỹ\s+-]{1,22}?)\s+(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g)].filter(
    (m) => Number(m[2]) < 1900 && Number(m[3]) < 1900,
  );
  if (slashRows.length >= 2) {
    return {
      kind: "grouped-bar",
      title: s.split(/[:—]/)[0]?.trim() || "Task 1 Comparison",
      yearA: yearsInHeader?.[1] ?? "Trước",
      yearB: yearsInHeader?.[2] ?? "Sau",
      unit: s.includes("%") || slashRows.every((r) => Number(r[2]) <= 100 && Number(r[3]) <= 100) ? "%" : "",
      rows: slashRows.map((m) => ({
        label: m[1].replace(/^(and|or)\s+/i, "").trim(),
        a: Number(m[2]),
        b: Number(m[3]),
      })),
    };
  }

  // 4) Time-series line format: "2019: 8%. 2020: 34%. 2021: 29%..."
  const lineMatches = [...s.matchAll(/\b((?:19|20)\d{2})\s*:\s*(\d+(?:\.\d+)?)\s*%?/g)];
  if (lineMatches.length >= 3) {
    return {
      kind: "line",
      title: s.split(".")[0]?.trim() || "Task 1 Trend Graph",
      unit: s.includes("%") ? "%" : "",
      points: lineMatches.map((m) => ({ x: m[1], y: Number(m[2]) })),
    };
  }

  // 5) Map before/after format: "Park 2010: ... Park 2024: ..."
  const mapMatches = [...s.matchAll(/([A-Za-zÀ-ỹ\s]+?\s(?:19|20)\d{2})\s*:\s*([^.]+)/g)];
  if (mapMatches.length >= 2) {
    return {
      kind: "map",
      title: "Bản đồ thay đổi (Before & After)",
      beforeLabel: mapMatches[0][1].trim(),
      afterLabel: mapMatches[1][1].trim(),
      beforeItems: mapMatches[0][2].split(/[,;]/).map((x) => x.trim()).filter(Boolean),
      afterItems: mapMatches[1][2].split(/[,;]/).map((x) => x.trim()).filter(Boolean),
    };
  }

  return null;
}

function GroupedBarSVG({
  rows,
  yearA,
  yearB,
  unit,
}: {
  rows: BarPair[];
  yearA: string;
  yearB: string;
  unit: string;
}) {
  const maxVal = Math.max(10, ...rows.flatMap((r) => [r.a, r.b]));
  const ceiling = Math.ceil(maxVal / 10) * 10;

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5 text-mute">
          <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" /> {yearA}
        </span>
        <span className="inline-flex items-center gap-1.5 text-mute">
          <span className="h-2.5 w-2.5 rounded-sm bg-lime" /> {yearB}
        </span>
      </div>

      {/* Horizontal / Vertical Responsive Bars */}
      <div className="space-y-3.5">
        {rows.map((row) => {
          const diff = Number((row.b - row.a).toFixed(1));
          const pctA = Math.max(2, (row.a / ceiling) * 100);
          const pctB = Math.max(2, (row.b / ceiling) * 100);
          return (
            <div key={row.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold capitalize text-white">{row.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                    diff > 0
                      ? "bg-emerald-500/15 text-emerald-300"
                      : diff < 0
                        ? "bg-bad/15 text-red-300"
                        : "bg-white/10 text-mute"
                  }`}
                >
                  {diff > 0 ? `+${diff}${unit}` : `${diff}${unit}`}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 shrink-0 font-mono text-[10.5px] text-mute">{yearA}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pctA}%` }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300"
                    />
                  </div>
                  <span className="w-12 shrink-0 text-right font-mono text-xs font-semibold text-cyan-300">
                    {row.a}
                    {unit}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-10 shrink-0 font-mono text-[10.5px] text-mute">{yearB}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pctB}%` }}
                      transition={{ duration: 0.65, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime"
                    />
                  </div>
                  <span className="w-12 shrink-0 text-right font-mono text-xs font-semibold text-lime">
                    {row.b}
                    {unit}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LineChartSVG({ points, unit }: { points: LinePoint[]; unit: string }) {
  const W = 520;
  const H = 200;
  const PAD_X = 44;
  const PAD_Y = 24;
  const maxVal = Math.max(10, ...points.map((p) => p.y));
  const ceiling = Math.ceil(maxVal / 10) * 10;

  const coords = points.map((p, idx) => {
    const x = PAD_X + (idx / Math.max(1, points.length - 1)) * (W - PAD_X * 2);
    const y = H - PAD_Y - (p.y / ceiling) * (H - PAD_Y * 2);
    return { ...p, cx: x, cy: y };
  });

  const pathD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.cx} ${c.cy}`).join(" ");
  const areaD = `${pathD} L ${coords[coords.length - 1].cx} ${H - PAD_Y} L ${coords[0].cx} ${H - PAD_Y} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-52 w-full min-w-[320px]">
        <defs>
          <linearGradient id="t1-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4F562" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#D4F562" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const y = H - PAD_Y - t * (H - PAD_Y * 2);
          const v = Math.round(t * ceiling);
          return (
            <g key={t}>
              <line x1={PAD_X} y1={y} x2={W - PAD_X} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
              <text x={8} y={y + 4} fill="#8E93A2" fontSize="11">
                {v}
                {unit}
              </text>
            </g>
          );
        })}
        <path d={areaD} fill="url(#t1-area)" />
        <motion.path
          d={pathD}
          fill="none"
          stroke="#D4F562"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8 }}
        />
        {coords.map((c) => (
          <g key={c.x}>
            <circle cx={c.cx} cy={c.cy} r="5" fill="#06070A" stroke="#D4F562" strokeWidth="2.5" />
            <text x={c.cx} y={c.cy - 10} textAnchor="middle" fill="#D4F562" fontSize="11" fontWeight="600">
              {c.y}
              {unit}
            </text>
            <text x={c.cx} y={H - 5} textAnchor="middle" fill="#8E93A2" fontSize="11">
              {c.x}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Task1Chart({ data }: { data: string }) {
  const parsed = useMemo(() => parseTask1(data), [data]);
  const [cityIdx, setCityIdx] = useState(0);

  if (!parsed) {
    return (
      <div className="mt-3 rounded-xl border border-white/[0.08] bg-zinc-950/70 p-3.5 font-serif text-sm text-mute">
        {data}
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-lime/25 bg-zinc-950/85 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime/15 text-lime">
            {parsed.kind === "line" ? (
              <TrendingUp className="h-4 w-4" />
            ) : parsed.kind === "map" ? (
              <MapPin className="h-4 w-4" />
            ) : (
              <BarChart3 className="h-4 w-4" />
            )}
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">Biểu đồ số liệu Task 1</p>
            <p className="text-sm font-semibold text-white">{parsed.title}</p>
          </div>
        </div>

        {parsed.kind === "multi-city" && (
          <AnimatedTabs
            value={String(cityIdx)}
            onChange={(v) => setCityIdx(Number(v))}
            items={parsed.cities.map((c, idx) => ({ id: String(idx), label: c.name }))}
          />
        )}
      </div>

      {parsed.kind === "multi-city" && (
        <GroupedBarSVG
          rows={parsed.cities[cityIdx]?.rows ?? parsed.cities[0].rows}
          yearA={parsed.yearA}
          yearB={parsed.yearB}
          unit={parsed.unit}
        />
      )}

      {parsed.kind === "grouped-bar" && (
        <GroupedBarSVG rows={parsed.rows} yearA={parsed.yearA} yearB={parsed.yearB} unit={parsed.unit} />
      )}

      {parsed.kind === "line" && <LineChartSVG points={parsed.points} unit={parsed.unit} />}

      {parsed.kind === "map" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-cyan-400/25 bg-cyan-950/15 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">{parsed.beforeLabel}</p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-text/90">
              {parsed.beforeItems.map((it) => (
                <li key={it} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-lime/25 bg-lime/[0.06] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-lime">{parsed.afterLabel}</p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-text/90">
              {parsed.afterItems.map((it) => (
                <li key={it} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[11px] leading-relaxed text-mute">
        Dữ liệu gốc: {data}
      </p>
    </div>
  );
}
