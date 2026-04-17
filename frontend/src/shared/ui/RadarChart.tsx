import { useState } from "react";

interface RadarChartProps {
  data: {
    label: string;
    value: number; // 0–100, teal (selected)
    benchmarkValue?: number; // 0–100, grey (benchmark)
  }[];
  size?: number;
  showBenchmark?: boolean;
  selectedLabel?: string;
  benchmarkLabel?: string;
}

export function RadarChart({
  data,
  size = 300,
  showBenchmark = false,
  selectedLabel = "Selected",
  benchmarkLabel = "Benchmark",
}: RadarChartProps) {
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  const center = size / 2;
  const radius = size / 2 - 44;
  const levels = 5;
  const angleStep = (Math.PI * 2) / data.length;

  const pt = (value: number, index: number) => {
    const angle = angleStep * index - Math.PI / 2;
    const d = (value / 100) * radius;
    return { x: center + d * Math.cos(angle), y: center + d * Math.sin(angle) };
  };

  const makePath = (values: number[]) =>
    values.map((v, i) => {
      const p = pt(v, i);
      return `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`;
    }).join(" ") + " Z";

  const mainPath = makePath(data.map((d) => d.value));
  const hasBench = showBenchmark && data.every((d) => d.benchmarkValue !== undefined);
  const benchPath = hasBench ? makePath(data.map((d) => d.benchmarkValue!)) : null;

  const handleDotClick = (i: number) => {
    setPinnedIdx((prev) => (prev === i ? null : i));
  };

  // Compute tooltip position, clamped inside SVG bounds
  const tooltipFor = (i: number) => {
    const item = data[i];
    const angle = angleStep * i - Math.PI / 2;
    const tipW = hasBench ? 110 : 90;
    const tipH = hasBench ? 52 : 36;
    const push = (item.value / 100) * radius + 18;
    let tx = center + push * Math.cos(angle);
    let ty = center + push * Math.sin(angle);
    tx = Math.max(tipW / 2 + 4, Math.min(size - tipW / 2 - 4, tx));
    ty = Math.max(tipH / 2 + 4, Math.min(size - tipH / 2 - 4, ty));
    return { tx, ty, tipW, tipH, item };
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="overflow-visible"
        onClick={(e) => {
          // Dismiss if clicking the SVG background
          if ((e.target as SVGElement).tagName === "svg" || (e.target as SVGElement).tagName === "rect") {
            setPinnedIdx(null);
          }
        }}
      >
        {/* Background dismiss rect */}
        <rect x={0} y={0} width={size} height={size} fill="transparent" />

        {/* Grid rings */}
        {Array.from({ length: levels }).map((_, i) => (
          <circle
            key={i}
            cx={center} cy={center}
            r={(radius / levels) * (i + 1)}
            fill="none" stroke="#232D3F" strokeWidth="1"
          />
        ))}

        {/* Spokes */}
        {data.map((_, i) => {
          const p = pt(100, i);
          return <line key={i} x1={center} y1={center} x2={p.x} y2={p.y} stroke="#232D3F" strokeWidth="1" />;
        })}

        {/* Benchmark polygon (grey) */}
        {benchPath && (
          <path d={benchPath} fill="rgba(165,172,187,0.08)" stroke="#A5ACBB" strokeWidth="1.5" strokeLinejoin="round" />
        )}

        {/* Main polygon (teal) */}
        <path d={mainPath} fill="rgba(15,181,214,0.18)" stroke="#0FB5D6" strokeWidth="2" strokeLinejoin="round" />

        {/* Benchmark dots (grey) */}
        {hasBench && data.map((item, i) => {
          const p = pt(item.benchmarkValue!, i);
          const isPinned = pinnedIdx === i;
          return (
            <g key={`bench-${i}`}>
              <circle cx={p.x} cy={p.y} r="12" fill="transparent" style={{ cursor: "pointer" }} onClick={() => handleDotClick(i)} />
              <circle
                cx={p.x} cy={p.y}
                r={isPinned ? 5 : 3.5}
                fill={isPinned ? "#A5ACBB" : "#6B7B99"}
                stroke="#0A0E14"
                strokeWidth="1.5"
                pointerEvents="none"
              />
            </g>
          );
        })}

        {/* Main (teal) dots */}
        {data.map((item, i) => {
          const p = pt(item.value, i);
          const isPinned = pinnedIdx === i;
          return (
            <g key={`main-${i}`}>
              <circle cx={p.x} cy={p.y} r="12" fill="transparent" style={{ cursor: "pointer" }} onClick={() => handleDotClick(i)} />
              <circle
                cx={p.x} cy={p.y}
                r={isPinned ? 6 : 4}
                fill="#0FB5D6"
                stroke="#0A0E14"
                strokeWidth="2"
                pointerEvents="none"
              />
            </g>
          );
        })}

        {/* Pinned tooltip */}
        {pinnedIdx !== null && (() => {
          const { tx, ty, tipW, tipH, item } = tooltipFor(pinnedIdx);
          return (
            <g pointerEvents="none">
              {/* Drop shadow */}
              <rect x={tx - tipW / 2 + 1} y={ty - tipH / 2 + 1} width={tipW} height={tipH} rx="5" fill="rgba(0,0,0,0.4)" />
              {/* Card */}
              <rect x={tx - tipW / 2} y={ty - tipH / 2} width={tipW} height={tipH} rx="5" fill="#131922" stroke="#0FB5D6" strokeWidth="1" />
              {/* Label */}
              <text x={tx} y={ty - tipH / 2 + 11} textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="monospace" fill="#6B7B99" letterSpacing="0.08em">
                {item.label.toUpperCase()}
              </text>
              {hasBench ? (
                <>
                  {/* Selected row */}
                  <circle cx={tx - tipW / 2 + 10} cy={ty - tipH / 2 + 26} r="3" fill="#0FB5D6" />
                  <text x={tx - tipW / 2 + 17} y={ty - tipH / 2 + 30} fontSize="9" fontWeight="600" fontFamily="monospace" fill="#8899AA">
                    {selectedLabel.split(" ")[0]}
                  </text>
                  <text x={tx + tipW / 2 - 6} y={ty - tipH / 2 + 30} textAnchor="end" fontSize="11" fontWeight="800" fontFamily="monospace" fill="#0FB5D6">
                    {item.value}
                  </text>
                  {/* Benchmark row */}
                  <circle cx={tx - tipW / 2 + 10} cy={ty - tipH / 2 + 42} r="3" fill="#6B7B99" />
                  <text x={tx - tipW / 2 + 17} y={ty - tipH / 2 + 46} fontSize="9" fontWeight="600" fontFamily="monospace" fill="#8899AA">
                    {benchmarkLabel.split(" ")[0]}
                  </text>
                  <text x={tx + tipW / 2 - 6} y={ty - tipH / 2 + 46} textAnchor="end" fontSize="11" fontWeight="800" fontFamily="monospace" fill="#A5ACBB">
                    {item.benchmarkValue}
                  </text>
                </>
              ) : (
                <text x={tx} y={ty + 8} textAnchor="middle" fontSize="14" fontWeight="800" fontFamily="monospace" fill="#0FB5D6">
                  {item.value}
                </text>
              )}
            </g>
          );
        })()}
      </svg>

      {/* Axis labels */}
      {data.map((item, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const ld = radius + 28;
        const x = center + ld * Math.cos(angle);
        const y = center + ld * Math.sin(angle);
        return (
          <div
            key={i}
            className="absolute text-xs font-medium text-pp-text-secondary pointer-events-none"
            style={{ left: `${x}px`, top: `${y}px`, transform: "translate(-50%, -50%)", width: "72px", textAlign: "center" }}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
}
