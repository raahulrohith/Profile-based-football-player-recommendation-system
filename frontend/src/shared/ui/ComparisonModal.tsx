import { useEffect, useState } from "react";
import { X, ArrowRight } from "lucide-react";
import { RadarChart } from "./RadarChart";
import { fullNationName } from "../utils/nationNames";
import { displayName, fullPosition } from "../utils/playerUtils";

interface StatRow {
  metric: string;
  benchmarkValue: string;
  selectedValue: string;
  positionAverage?: string;
  difference: string;
  diffType: "positive" | "negative" | "neutral";
}

interface ComparisonModalProps {
  benchmarkName: string;
  benchmarkTeam: string;
  benchmarkPosition: string;
  benchmarkAge: number;
  benchmarkLeague: string;
  benchmarkNation?: string;
  benchmarkPhotoUrl?: string;
  benchmarkRadar: { label: string; value: number }[];
  selectedName: string;
  selectedTeam: string;
  selectedPosition: string;
  selectedAge: number;
  selectedLeague: string;
  selectedNation?: string;
  selectedPhotoUrl?: string;
  selectedRadar: { label: string; value: number }[];
  stats: StatRow[];
  onClose: () => void;
  onFindMoreLike: () => void;
  benchmarkProfile?: string;
  selectedProfile?: string;
  onViewSelectedDetail?: () => void;
  onViewBenchmarkDetail?: () => void;
}

function PlayerCard({ label, name, team, pos, age, league, nation, profile, photoUrl, onView }: {
  label: string; name: string; team: string; pos: string; age: number;
  league: string; nation?: string; profile?: string; photoUrl?: string; onView?: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const showPhoto = !!photoUrl && !imgError;
  const dn = displayName(name);
  const initials = dn.split(" ").map((n) => n[0]).join("").slice(0, 2);
  return (
    <div className="bg-pp-hover/50 rounded-lg p-4 flex flex-col">
      <p className="text-xs font-semibold uppercase text-pp-text-tertiary mb-3">{label}</p>
      <div className="flex gap-4 mb-3">
        {/* Portrait photo */}
        <div className="w-20 h-28 rounded-lg overflow-hidden bg-pp-card border border-pp-border flex-shrink-0 flex items-center justify-center">
          {showPhoto ? (
            <img src={photoUrl} alt={dn} onError={() => setImgError(true)} className="w-full h-full object-cover object-top" />
          ) : (
            <span className="text-2xl font-bold text-pp-text-tertiary/30">{initials}</span>
          )}
        </div>
        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-pp-text-primary mb-1 truncate">{dn}</h3>
          <p className="text-sm text-pp-text-secondary mb-2">
            {team}
            {nation && <span className="text-pp-accent ml-2">• {fullNationName(nation)}</span>}
          </p>
          <p className="text-xs text-pp-text-tertiary">
            {age} yrs{" • "}{fullPosition(pos)}
            {profile && profile !== "—" && <span className="text-pp-accent"> • {profile}</span>}
            {" • "}{league}
          </p>
        </div>
      </div>
      {onView && (
        <button onClick={(e) => { e.stopPropagation(); onView(); }} className="mt-auto text-[11px] font-semibold text-pp-accent hover:underline text-right">
          View profile →
        </button>
      )}
    </div>
  );
}

export function ComparisonModal({
  benchmarkName, benchmarkTeam, benchmarkPosition, benchmarkAge, benchmarkLeague, benchmarkNation, benchmarkPhotoUrl, benchmarkRadar,
  selectedName, selectedTeam, selectedPosition, selectedAge, selectedLeague, selectedNation, selectedPhotoUrl, selectedRadar,
  stats, onClose, onFindMoreLike, onViewSelectedDetail, onViewBenchmarkDetail,
  benchmarkProfile, selectedProfile,
}: ComparisonModalProps) {
  const mergedRadar = benchmarkRadar.map((item, idx) => ({
    label: item.label,
    value: selectedRadar[idx]?.value ?? 0,
    benchmarkValue: item.value,
  }));

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const shortBenchmark = displayName(benchmarkName).split(" ")[0];
  const shortSelected = displayName(selectedName).split(" ")[0];

  return (
    <div className="fixed inset-0 z-50 bg-pp-base/95 backdrop-blur-sm overflow-y-auto">
      {/* Clicking the dark area outside the card closes the modal */}
      <div
        className="flex items-start justify-center min-h-full p-4 py-8"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div
          className="w-full max-w-6xl bg-pp-card border border-pp-border rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-pp-card border-b border-pp-border px-6 py-4 flex items-center justify-between z-10 rounded-t-lg">
            <h2 className="text-xl font-semibold text-pp-text-primary">Player Comparison</h2>
            <button onClick={onClose} className="p-2 hover:bg-pp-hover rounded-lg transition-colors">
              <X className="w-5 h-5 text-pp-text-secondary hover:text-pp-text-primary" />
            </button>
          </div>

          {/* Two-column player headers */}
          <div className="grid grid-cols-2 gap-6 p-6">
            <PlayerCard label="Benchmark Player" name={benchmarkName} team={benchmarkTeam} pos={benchmarkPosition} age={benchmarkAge} league={benchmarkLeague} nation={benchmarkNation} profile={benchmarkProfile} photoUrl={benchmarkPhotoUrl} onView={onViewBenchmarkDetail} />
            <PlayerCard label="Selected Player" name={selectedName} team={selectedTeam} pos={selectedPosition} age={selectedAge} league={selectedLeague} nation={selectedNation} profile={selectedProfile} photoUrl={selectedPhotoUrl} onView={onViewSelectedDetail} />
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
                    <th className="px-4 py-3 text-xs font-semibold uppercase text-pp-text-tertiary text-left w-[40%]">
                      Metric
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase text-pp-text-tertiary text-center">
                      {shortBenchmark}
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase text-pp-text-tertiary text-center">
                      {shortSelected}
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase text-pp-text-tertiary text-center">
                      Pos Avg
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase text-pp-text-tertiary text-center">
                      Diff
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((row, i) => {
                    const bv = parseFloat(row.benchmarkValue);
                    const sv = parseFloat(row.selectedValue);
                    const benchWins = !isNaN(bv) && !isNaN(sv) && bv > sv;
                    const selectedWins = !isNaN(bv) && !isNaN(sv) && sv > bv;
                    return (
                      <tr key={i} className="border-b border-pp-border/50 last:border-b-0 hover:bg-pp-card/50 transition-colors">
                        <td className="px-4 py-3 text-sm text-pp-text-primary">{row.metric}</td>
                        <td className={`px-4 py-3 text-center text-sm font-mono font-semibold ${benchWins ? "text-pp-success" : "text-pp-text-secondary"}`}>
                          {row.benchmarkValue}
                        </td>
                        <td className={`px-4 py-3 text-center text-sm font-mono font-semibold ${selectedWins ? "text-pp-success" : "text-pp-text-secondary"}`}>
                          {row.selectedValue}
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-mono text-pp-text-tertiary">
                          {row.positionAverage ?? "—"}
                        </td>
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
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer CTA */}
          <div className="sticky bottom-0 bg-pp-card border-t border-pp-border px-6 py-4 rounded-b-lg">
            <button
              onClick={onFindMoreLike}
              className="w-full h-11 bg-pp-accent hover:bg-pp-accent/90 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
            >
              Find more like {selectedName.replace(/ in .*$/, "").split(" ")[0]}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
