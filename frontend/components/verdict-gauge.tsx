"use client";

import { Verdict } from "@/lib/api";

const ZONES: { verdict: Verdict; color: string; angle: number }[] = [
  { verdict: "Not Yet", color: "#E1613D", angle: -60 },
  { verdict: "Almost There", color: "#F2A93B", angle: 0 },
  { verdict: "Qualified", color: "#3FCFA6", angle: 60 },
];

// Converts a polar coordinate (center 100,100 radius r) at `deg` (0 = up)
// into an SVG x/y point.
function polar(deg: number, r: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: 100 + r * Math.cos(rad), y: 100 + r * Math.sin(rad) };
}

function arcPath(startDeg: number, endDeg: number, r: number) {
  const start = polar(startDeg, r);
  const end = polar(endDeg, r);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function VerdictGauge({ verdict }: { verdict: Verdict }) {
  const active = ZONES.find((z) => z.verdict === verdict) ?? ZONES[1];
  const needleAngle = active.angle;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 200 140"
        className="w-64 sm:w-72"
        style={{ overflow: "visible" }}
      >
        {/* Zone arcs: Not Yet (-90..-30) / Almost There (-30..30) / Qualified (30..90) */}
        <path d={arcPath(-90, -30, 80)} stroke="#E1613D" strokeWidth="14" fill="none" strokeLinecap="round" opacity={verdict === "Not Yet" ? 1 : 0.25} />
        <path d={arcPath(-30, 30, 80)} stroke="#F2A93B" strokeWidth="14" fill="none" strokeLinecap="round" opacity={verdict === "Almost There" ? 1 : 0.25} />
        <path d={arcPath(30, 90, 80)} stroke="#3FCFA6" strokeWidth="14" fill="none" strokeLinecap="round" opacity={verdict === "Qualified" ? 1 : 0.25} />

        {/* Tick labels */}
        <text x="18" y="118" className="fill-ink-dim" fontSize="8" fontFamily="var(--font-mono)">NOT YET</text>
        <text x="82" y="24" className="fill-ink-dim" fontSize="8" fontFamily="var(--font-mono)">ALMOST</text>
        <text x="148" y="118" className="fill-ink-dim" fontSize="8" fontFamily="var(--font-mono)">QUALIFIED</text>

        {/* Needle */}
        <g
          style={{
            transformOrigin: "100px 100px",
            // @ts-expect-error custom property used by tailwind keyframe
            "--needle-angle": `${needleAngle}deg`,
          }}
          className="animate-sweep"
        >
          <line x1="100" y1="100" x2="100" y2="34" stroke={active.color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="100" cy="100" r="7" fill={active.color} />
        </g>
      </svg>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-ink-dim">
        Alignment reading
      </div>
    </div>
  );
}
