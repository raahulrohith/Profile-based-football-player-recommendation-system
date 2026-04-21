import { useState } from "react";
import { searchByCriteria } from "../../shared/api/mockApi";
import type { AppBootstrap, CriteriaResult, SoloMetric } from "../../shared/types/app";
import { FilterPanel, type FilterState } from "../../shared/ui/FilterPanel";
import { FilterChip } from "../../shared/ui/FilterChip";
import { PlayerCard } from "../../shared/ui/PlayerCard";
import { PlayerDetailModal } from "../../shared/ui/PlayerDetailModal";

interface CriteriaPageProps {
  bootstrap: AppBootstrap;
}

function normalise(value: number, min: number, max: number): number {
  if (max <= min) return 20;
  return Math.round(Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)));
}

function soloToRadar(metrics: SoloMetric[]) {
  return metrics.slice(0, 6).map((m) => ({ label: m.label, value: normalise(m.value, m.min, m.max) }));
}

function soloToStats(metrics: SoloMetric[]) {
  return metrics.slice(0, 5).map((m) => ({
    label: m.label,
    value: m.value.toFixed(2).replace(/\.?0+$/, ""),
    comparison: "—",
    comparisonType: "neutral" as const,
  }));
}

const DEFAULT_FILTERS: FilterState = {
  positionFamily: undefined,
  specificRoles: [],
  ageRange: [18, 40],
  leagues: [],
  teams: [],
  playingStyles: [],
  contractStatus: [],
};

export function CriteriaPage({ bootstrap }: CriteriaPageProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [result, setResult] = useState<CriteriaResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [sortOrder, setSortOrder] = useState<string>("Relevance");

  const handleApply = async () => {
    setAppliedFilters(filters);
    if (!filters.positionFamily) return;
    const profile = filters.specificRoles[0] ?? (bootstrap.positionProfiles[filters.positionFamily]?.[0] ?? "");
    setLoading(true);
    try {
      const data = await searchByCriteria(
        profile,
        filters.ageRange[1],
        filters.teams,
        filters.leagues,
        filters.playingStyles,
        filters.contractStatus,
      );
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setResult(null);
  };

  const removeChip = (key: keyof FilterState, value?: string) => {
    const updated = { ...appliedFilters };
    if (key === "positionFamily") { delete updated.positionFamily; updated.specificRoles = []; }
    else if (key === "ageRange") { updated.ageRange = [18, 40]; }
    else if (value && Array.isArray(updated[key])) {
      (updated as Record<string, unknown>)[key] = (updated[key] as string[]).filter((v) => v !== value);
    }
    setFilters(updated);
    setAppliedFilters(updated);
  };

  const chips: { label: string; onRemove: () => void }[] = [];
  if (appliedFilters.positionFamily) chips.push({ label: appliedFilters.positionFamily, onRemove: () => removeChip("positionFamily") });
  appliedFilters.specificRoles.forEach((r) => chips.push({ label: r, onRemove: () => removeChip("specificRoles", r) }));
  if (appliedFilters.ageRange[0] !== 18 || appliedFilters.ageRange[1] !== 40)
    chips.push({ label: `Age: ${appliedFilters.ageRange[0]}–${appliedFilters.ageRange[1]}`, onRemove: () => removeChip("ageRange") });
  appliedFilters.leagues.forEach((l) => chips.push({ label: l, onRemove: () => removeChip("leagues", l) }));
  appliedFilters.teams.forEach((team) => chips.push({ label: team, onRemove: () => removeChip("teams", team) }));
  appliedFilters.playingStyles.forEach((style) => chips.push({ label: style, onRemove: () => removeChip("playingStyles", style) }));
  appliedFilters.contractStatus.forEach((status) => chips.push({ label: status, onRemove: () => removeChip("contractStatus", status) }));

  const sortedResults = result ? [...result.results].sort((a, b) => {
    if (sortOrder === "Age (Ascending)") return a.summary.age - b.summary.age;
    if (sortOrder === "Age (Descending)") return b.summary.age - a.summary.age;
    return 0; // Relevance = API order
  }) : [];

  const selectedRec = selectedIdx !== null ? sortedResults[selectedIdx] ?? null : null;

  return (
    <div className="min-h-screen pt-14 bg-pp-base">
      <FilterPanel
        filters={filters}
        leagueOptions={bootstrap.leagues ?? []}
        teamOptions={bootstrap.teams}
        positionProfiles={bootstrap.positionProfiles}
        onChange={setFilters}
        onApply={handleApply}
        onReset={handleReset}
      />

      <div className="ml-[280px] p-6">
        {/* Header */}
        <div className="mb-6">
          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-semibold uppercase text-pp-text-tertiary">Active Filters:</span>
              {chips.map((chip, i) => <FilterChip key={i} {...chip} />)}
            </div>
          )}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-pp-text-primary">Search Results</h2>
              {result && (
                <p className="text-sm text-pp-text-secondary mt-1">
                  <span className="text-pp-accent font-semibold">{result.results.length}</span> players match your criteria
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-pp-text-tertiary">Sort by:</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="px-3 py-1.5 bg-pp-card border border-pp-border rounded text-sm text-pp-text-primary focus:border-pp-accent focus:outline-none"
              >
                <option>Relevance</option>
                <option>Age (Ascending)</option>
                <option>Age (Descending)</option>
              </select>
            </div>
          </div>
        </div>

        {/* States */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-12 h-12 border-2 border-pp-border border-t-pp-accent rounded-full animate-spin" />
            <p className="text-sm text-pp-text-secondary">Loading results…</p>
          </div>
        ) : result ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sortedResults.map((rec, idx) => (
              <PlayerCard
                key={rec.summary.name}
                name={rec.summary.name}
                team={rec.summary.team}
                position={rec.summary.position}
                age={rec.summary.age}
                league={rec.summary.league}
                nation={rec.summary.nation}
                photoUrl={rec.summary.photoUrl}
                styleTag={rec.summary.profile}
                showCompareButton={false}
                onClick={() => setSelectedIdx(idx)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-16 h-16 rounded-full bg-pp-card border border-pp-border flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-pp-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-pp-text-primary mb-2">No filters applied</h3>
            <p className="text-sm text-pp-text-secondary text-center max-w-md">
              Use the filter panel on the left to set your search criteria and find players that match your requirements.
            </p>
          </div>
        )}
      </div>

      {/* Player Detail Modal */}
      {selectedRec && (
        <PlayerDetailModal
          name={selectedRec.summary.name}
          team={selectedRec.summary.team}
          league={selectedRec.summary.league}
          position={selectedRec.summary.position}
          age={selectedRec.summary.age}
          nation={selectedRec.summary.nation}
          profile={selectedRec.summary.profile}
          photoUrl={selectedRec.summary.photoUrl}
          clubLogoUrl={selectedRec.summary.clubLogoUrl}
          radarData={soloToRadar(selectedRec.chart.metrics)}
          topStats={soloToStats(selectedRec.chart.metrics)}
          careerHistory={selectedRec.summary.careerHistory ?? [
            { team: selectedRec.summary.team, startYear: 2021, endYear: null, league: selectedRec.summary.league },
          ]}
          similarPlayers={result?.results
            .filter((r) => r.summary.name !== selectedRec.summary.name)
            .slice(0, 4)
            .map((r) => ({ name: r.summary.name, team: r.summary.team, position: r.summary.position, age: r.summary.age, league: r.summary.league, nation: r.summary.nation, styleTag: r.summary.profile, photoUrl: r.summary.photoUrl }))}
          onClose={() => setSelectedIdx(null)}
        />
      )}
    </div>
  );
}
