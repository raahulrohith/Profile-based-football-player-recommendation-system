import { X, ArrowRight } from "lucide-react";
import { RadarChart } from "./RadarChart";

interface StatRow {
  metric: string;
  benchmarkValue: string;
  selectedValue: string;
  difference: string;
  diffType: "positive" | "negative" | "neutral";
}

interface ComparisonModalProps {
  benchmarkName: string;
  benchmarkTeam: string;
  benchmarkPosition: string;
  benchmarkAge: number;
  benchmarkLeague: string;
  benchmarkRadar: { label: string; value: number }[];
  selectedName: string;
  selectedTeam: string;
  selectedPosition: string;
  selectedAge: number;
  selectedLeague: string;
  selectedRadar: { label: string; value: number }[];
  stats: StatRow[];
  onClose: () => void;
  onFindMoreLike: () => void;
}

export function ComparisonModal({
  benchmarkName, benchmarkTeam, benchmarkPosition, benchmarkAge, benchmarkLeague, benchmarkRadar,
  selectedName, selectedTeam, selectedPosition, selectedAge, selectedLeague, selectedRadar,
  stats, onClose, onFindMoreLike,
}: ComparisonModalProps) {
  const mergedRadar = benchmarkRadar.map((item, idx) => ({
    label: item.label,
    value: selectedRadar[idx]?.value ?? 0,
    benchmarkValue: item.value,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-pp-base/95 backdrop-blur-sm">
      <div className="w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-pp-card border border-pp-border rounded-lg shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-pp-card border-b border-pp-border px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-semibold text-pp-text-primary">Player Comparison</h2>
          <button onClick={onClose} className="p-2 hover:bg-pp-hover rounded-lg transition-colors">
            <X className="w-5 h-5 text-pp-text-secondary hover:text-pp-text-primary" />
          </button>
        </div>

        {/* Two-column player headers */}
        <div className="grid grid-cols-2 gap-6 p-6">
          {[
            { label: "Benchmark Player", name: benchmarkName, team: benchmarkTeam, pos: benchmarkPosition, age: benchmarkAge, league: benchmarkLeague },
            { label: "Selected Player", name: selectedName, team: selectedTeam, pos: selectedPosition, age: selectedAge, league: selectedLeague },
          ].map(({ label, name, team, pos, age, league }) => (
            <div key={label} className="bg-pp-hover/50 rounded-lg p-4">
              <p className="text-xs font-semibold uppercase text-pp-text-tertiary mb-3">{label}</p>
              <div className="relative w-full h-28 bg-gradient-to-br from-pp-hover via-pp-card to-pp-base rounded-lg mb-4 flex items-center justify-center">
                <div className="text-5xl font-bold text-pp-text-tertiary/20">
                  {name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
              </div>
              <h3 className="text-lg font-semibold text-pp-text-primary mb-1">{name}</h3>
              <p className="text-sm text-pp-text-secondary mb-2">{team}</p>
              <div className="flex gap-3 text-xs text-pp-text-tertiary">
                <span>{pos}</span><span>•</span><span>{age} yrs</span><span>•</span><span>{league}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Radar comparison */}
        <div className="px-6 pb-6">
          <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-4">Profile Comparison</h3>
          <div className="flex justify-center bg-pp-hover/30 rounded-lg p-6">
            <RadarChart
              data={mergedRadar}
              size={340}
              showBenchmark
              selectedLabel={selectedName}
              benchmarkLabel={benchmarkName}
            />
          </div>
          <div className="flex justify-center gap-6 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-pp-accent" />
              <span className="text-xs text-pp-text-secondary">{selectedName}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-pp-text-secondary" />
              <span className="text-xs text-pp-text-secondary">{benchmarkName}</span>
            </div>
          </div>
        </div>

        {/* Stats table */}
        <div className="px-6 pb-6">
          <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-4">Statistical Comparison</h3>
          <div className="bg-pp-hover/30 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-pp-border">
                  {["Metric", "Benchmark", "Selected", "Difference"].map((h) => (
                    <th key={h} className={`px-4 py-3 text-xs font-semibold uppercase text-pp-text-tertiary ${h === "Metric" ? "text-left" : "text-center"}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((row, i) => (
                  <tr key={i} className="border-b border-pp-border/50 last:border-b-0 hover:bg-pp-card/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-pp-text-primary">{row.metric}</td>
                    <td className="px-4 py-3 text-center text-sm font-mono text-pp-text-secondary">{row.benchmarkValue}</td>
                    <td className="px-4 py-3 text-center text-sm font-mono text-pp-text-secondary">{row.selectedValue}</td>
                    <td className="px-4 py-3 text-center text-sm font-mono font-semibold">
                      <span className={
                        row.diffType === "positive" ? "text-pp-success"
                        : row.diffType === "negative" ? "text-pp-error"
                        : "text-pp-text-tertiary"
                      }>
                        {row.difference}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="sticky bottom-0 bg-pp-card border-t border-pp-border px-6 py-4">
          <button
            onClick={onFindMoreLike}
            className="w-full h-11 bg-pp-accent hover:bg-pp-accent/90 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
          >
            Find more like {selectedName.split(" ")[0]}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
