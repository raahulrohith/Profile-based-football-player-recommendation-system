import { useState, useMemo } from "react";
import { Search, ChevronDown, ArrowLeft } from "lucide-react";
import { searchBenchmarkPlayer } from "../../shared/api/mockApi";
import type { AppBootstrap, BenchmarkResult, ComparisonMetric } from "../../shared/types/app";
import { BenchmarkPanel } from "../../shared/ui/BenchmarkPanel";
import { ComparisonModal } from "../../shared/ui/ComparisonModal";
import { PlayerDetailModal } from "../../shared/ui/PlayerDetailModal";
import { fullNationName } from "../../shared/utils/nationNames";

interface BenchmarkPageProps {
  bootstrap: AppBootstrap;
}

function normalise(v: number, min: number, max: number) {
  if (max <= min) return 20;
  return Math.round(Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100)));
}

function metricsToRadar(metrics: ComparisonMetric[], useRef: boolean) {
  return metrics.slice(0, 6).map((m) => ({
    label: m.label,
    value: normalise(useRef ? m.reference : m.comparison, m.min, m.max),
  }));
}

/** Strip " in TeamName" suffix from API player strings */
function displayName(raw: string) {
  return raw.replace(/ in .*$/, "").trim();
}

const SCORE_FALLBACKS = [95, 91, 88, 85, 82, 79, 77, 74, 72, 70];
const SESSION_ID = "0X" + Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase().padStart(6, "0");

// ── Search input used in the hero empty state ──────────────────────────────────
function HeroSearch({
  query, onChange, onSelect, options,
}: {
  query: string;
  onChange: (v: string) => void;
  onSelect: (raw: string) => void;
  options: string[];
}) {
  const [focused, setFocused] = useState(false);
  const results = useMemo(() => {
    if (query.length < 2) return [];
    return options
      .filter((n) => displayName(n).toLowerCase().includes(query.toLowerCase()))
      .slice(0, 8);
  }, [query, options]);

  return (
    <div className="relative w-full">
      <div
        className={`flex items-center gap-4 h-14 px-5 bg-pp-card border-2 rounded-xl transition-all ${
          focused
            ? "border-pp-accent shadow-[0_0_0_4px_rgba(15,181,214,0.12)]"
            : "border-pp-border hover:border-pp-border/80"
        }`}
      >
        <Search className={`w-5 h-5 flex-shrink-0 transition-colors ${focused ? "text-pp-accent" : "text-pp-text-tertiary"}`} />
        <input
          value={query}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search by player name…"
          className="flex-1 bg-transparent border-none outline-none text-[16px] text-pp-text-primary placeholder:text-pp-text-tertiary font-mono"
          autoComplete="off"
          spellCheck={false}
        />
        <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 bg-pp-hover border border-pp-border rounded text-[11px] font-mono text-pp-text-tertiary select-none">
          ⌘K
        </kbd>
      </div>

      {focused && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-pp-card border border-pp-border rounded-xl shadow-2xl z-50 max-h-72 overflow-y-auto">
          {results.map((raw) => (
            <button
              key={raw}
              onMouseDown={() => onSelect(raw)}
              className="w-full px-5 py-3 text-left text-sm text-pp-text-primary hover:bg-pp-hover font-mono border-b border-pp-border/40 last:border-b-0 transition-colors flex items-center gap-3"
            >
              <div className="w-7 h-7 rounded-full bg-pp-hover border border-pp-border flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-pp-text-tertiary">
                {displayName(raw).split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <span>{displayName(raw)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Compact search bar used in the results header ─────────────────────────────
function CompactSearch({
  query, onChange, onSelect, options,
}: {
  query: string;
  onChange: (v: string) => void;
  onSelect: (raw: string) => void;
  options: string[];
}) {
  const [focused, setFocused] = useState(false);
  const results = useMemo(() => {
    if (query.length < 2) return [];
    return options
      .filter((n) => displayName(n).toLowerCase().includes(query.toLowerCase()))
      .slice(0, 8);
  }, [query, options]);

  return (
    <div className="relative w-full max-w-sm">
      <div className={`flex items-center gap-2 h-9 px-3 bg-pp-hover border rounded transition-all ${focused ? "border-pp-accent" : "border-pp-border"}`}>
        <Search className="w-3.5 h-3.5 text-pp-text-tertiary flex-shrink-0" />
        <input
          value={query}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search new player…"
          className="flex-1 bg-transparent border-none outline-none text-[13px] text-pp-text-primary placeholder:text-pp-text-tertiary font-mono"
        />
      </div>
      {focused && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-pp-card border border-pp-border rounded-lg shadow-2xl z-50 max-h-56 overflow-y-auto">
          {results.map((raw) => (
            <button
              key={raw}
              onMouseDown={() => onSelect(raw)}
              className="w-full px-4 py-2.5 text-left text-sm text-pp-text-primary hover:bg-pp-hover font-mono border-b border-pp-border/40 last:border-b-0 transition-colors"
            >
              {displayName(raw)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Single result row ─────────────────────────────────────────────────────────
function ResultRow({
  name, team, position, age, league, nation, profile, score, photoUrl, onClick, onView,
}: {
  name: string; team: string; position: string; age: number;
  league: string; nation?: string; profile: string; score: number;
  photoUrl?: string; onClick: () => void; onView: () => void;
}) {
  const dn = name.replace(/ in .*$/, "").trim();
  const initials = dn.split(" ").map((n) => n[0]).join("").slice(0, 2);
  const [imgError, setImgError] = useState(false);
  const showPhoto = !!photoUrl && !imgError;
  const scoreColor = score >= 90
    ? "text-pp-success border-pp-success/50 bg-pp-success/10"
    : score >= 80
    ? "text-pp-accent border-pp-accent/50 bg-pp-accent/10"
    : "text-pp-text-secondary border-pp-border bg-pp-hover";
  const nationFull = fullNationName(nation);

  return (
    <div className="w-full flex items-center gap-4 px-5 py-4 bg-pp-card border border-pp-border rounded-lg hover:border-pp-accent/50 hover:bg-pp-hover transition-all group">
      <div className="w-11 h-11 rounded-full bg-pp-hover border border-pp-border flex items-center justify-center flex-shrink-0 group-hover:border-pp-accent/40 transition-colors overflow-hidden">
        {showPhoto ? (
          <img src={photoUrl} alt={dn} onError={() => setImgError(true)} className="w-full h-full object-cover object-center" />
        ) : (
          <span className="text-xs font-bold text-pp-text-secondary font-mono">{initials}</span>
        )}
      </div>
      <button onClick={onClick} className="flex-1 min-w-0 text-left">
        <p className="text-[15px] font-semibold text-pp-text-primary truncate">{dn}</p>
        <p className="text-xs text-pp-text-tertiary font-mono mt-0.5">
          {team}{nationFull ? ` · ${nationFull}` : ""} · {age} yrs
        </p>
      </button>
      <div className="hidden md:block w-24 flex-shrink-0">
        <p className="text-[9px] font-semibold uppercase text-pp-text-tertiary tracking-widest font-mono mb-0.5">Position</p>
        <p className="text-sm font-bold text-pp-text-primary font-mono">{position}</p>
      </div>
      <div className="hidden lg:block w-32 flex-shrink-0">
        <p className="text-[9px] font-semibold uppercase text-pp-text-tertiary tracking-widest font-mono mb-0.5">League</p>
        <p className="text-sm font-semibold text-pp-accent font-mono truncate">{league}</p>
      </div>
      <div className={`flex-shrink-0 px-3 py-1.5 border rounded text-xs font-black font-mono tracking-wide ${scoreColor}`}>
        {score}% MATCH
      </div>
      {profile && profile !== "—" && (
        <div className="flex-shrink-0 hidden xl:block">
          <span className="px-2.5 py-1 bg-pp-hover border border-pp-border rounded text-[10px] font-bold uppercase text-pp-text-tertiary tracking-wider">
            {profile}
          </span>
        </div>
      )}
      <button
        onClick={onView}
        className="flex-shrink-0 px-3 py-1.5 bg-pp-hover border border-pp-border hover:border-pp-accent hover:text-pp-accent rounded text-[10px] font-bold uppercase tracking-wider font-mono text-pp-text-tertiary transition-colors"
      >
        View
      </button>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function BenchmarkPage({ bootstrap }: BenchmarkPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRaw, setSelectedRaw] = useState<string | null>(null);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comparisonIdx, setComparisonIdx] = useState<number | null>(null);
  const [selectedDetailIdx, setSelectedDetailIdx] = useState<number | "benchmark" | null>(null);
  const [visibleCount, setVisibleCount] = useState(6);

  const handleSelect = async (raw: string) => {
    setSelectedRaw(raw);
    setSearchQuery("");
    setLoading(true);
    setError(null);
    setVisibleCount(6);
    try {
      const data = await searchBenchmarkPlayer(raw);
      setResult(data);
    } catch {
      setError("Failed to load. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedRaw(null);
    setSearchQuery("");
    setResult(null);
    setError(null);
  };

  const benchmarkRadar = result
    ? metricsToRadar(result.recommendations[0]?.chart.metrics ?? [], true)
    : [];

  const allMetrics = result?.recommendations[0]?.chart.metrics ?? [];
  const pos = result?.selectedPlayer.position?.toUpperCase() ?? "";
  const isDefensive = pos === "DF" || pos === "GK";
  const orderedMetrics = isDefensive
    ? [...allMetrics.filter(m => !m.label.toLowerCase().includes("goal") && !m.label.toLowerCase().includes("assist")),
       ...allMetrics.filter(m => m.label.toLowerCase().includes("goal") || m.label.toLowerCase().includes("assist"))]
    : allMetrics;
  const topMetric = orderedMetrics[0];
  const stat1 = topMetric
    ? { label: topMetric.label, value: topMetric.reference.toFixed(2).replace(/\.?0+$/, "") }
    : { label: "Position", value: result?.selectedPlayer.position ?? "—" };
  const topMetric2 = orderedMetrics[1];
  const stat2 = topMetric2
    ? { label: topMetric2.label, value: topMetric2.reference.toFixed(2).replace(/\.?0+$/, "") }
    : { label: "Age", value: String(result?.selectedPlayer.age ?? "—") };

  const comparisonRec = comparisonIdx !== null && result ? result.recommendations[comparisonIdx] : null;

  const handleFindMoreLike = () => {
    if (comparisonRec) {
      setComparisonIdx(null);
      handleSelect(comparisonRec.summary.name);
    }
  };

  // Popular quick-search players (pick from dataset, trimmed for display)
  const popularPlayers = bootstrap.players.slice(0, 8);

  return (
    <div className="min-h-screen pt-14 bg-pp-base flex flex-col">

      {/* ── EMPTY / HERO STATE ─────────────────────────────────────────────── */}
      {!selectedRaw && !loading && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">

          {/* Heading block */}
          <div className="text-center mb-10">
            <p className="text-[11px] font-mono text-pp-accent uppercase tracking-[0.35em] mb-4">
              PlayerPulse // Similarity Engine
            </p>
            <h1 className="text-[42px] font-black text-pp-text-primary uppercase tracking-tight leading-none mb-4">
              Benchmark Any Player
            </h1>
            <p className="text-[14px] text-pp-text-secondary font-mono max-w-md mx-auto leading-relaxed">
              Search a player to activate PulseScore™ similarity analysis and find
              statistically comparable targets.
            </p>
          </div>

          {/* Big search */}
          <div className="w-full max-w-2xl mb-8">
            <HeroSearch
              query={searchQuery}
              onChange={setSearchQuery}
              onSelect={handleSelect}
              options={bootstrap.players}
            />
          </div>

          {/* Quick access pills */}
          <div className="w-full max-w-2xl">
            <p className="text-[10px] font-mono uppercase text-pp-text-tertiary tracking-[0.2em] mb-3">
              Quick Access · {bootstrap.players.length.toLocaleString()} players indexed
            </p>
            <div className="flex flex-wrap gap-2">
              {popularPlayers.map((raw) => (
                <button
                  key={raw}
                  onClick={() => handleSelect(raw)}
                  className="px-3.5 py-2 bg-pp-card border border-pp-border hover:border-pp-accent hover:text-pp-accent rounded-lg text-[12px] font-mono text-pp-text-secondary transition-all"
                >
                  {displayName(raw)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── LOADING STATE (before selected player is set) ──────────────────── */}
      {loading && !selectedRaw && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-2 border-pp-border border-t-pp-accent rounded-full animate-spin" />
          <p className="text-xs text-pp-text-tertiary font-mono uppercase tracking-widest">Initialising PulseScore™ analysis…</p>
        </div>
      )}

      {/* ── RESULTS STATE ─────────────────────────────────────────────────── */}
      {selectedRaw && (
        <div className="flex-1 flex flex-col px-6 py-5 gap-4">

          {/* Results top bar: back + player name + new search */}
          <div className="flex items-center justify-between gap-4 pb-1 border-b border-pp-border">
            <div className="flex items-center gap-3">
              <button
                onClick={handleClear}
                className="flex items-center gap-1.5 text-[11px] font-mono text-pp-text-tertiary hover:text-pp-accent transition-colors uppercase tracking-wider"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <div className="h-3.5 w-px bg-pp-border" />
              <p className="text-[10px] font-mono text-pp-text-tertiary uppercase tracking-widest">Benchmark:</p>
              <p className="text-sm font-bold text-pp-text-primary font-mono">
                {selectedRaw ? displayName(selectedRaw) : "—"}
              </p>
            </div>
            <CompactSearch
              query={searchQuery}
              onChange={setSearchQuery}
              onSelect={handleSelect}
              options={bootstrap.players}
            />
          </div>

          {/* Main content: left panel + results */}
          <div className="flex gap-5 items-start flex-1">

            {/* Left benchmark panel */}
            {result && (
              <BenchmarkPanel
                playerName={result.selectedPlayer.name}
                team={result.selectedPlayer.team}
                league={result.selectedPlayer.league}
                nation={result.selectedPlayer.nation}
                position={result.selectedPlayer.position}
                age={result.selectedPlayer.age}
                profile={result.selectedPlayer.profile}
                photoUrl={result.selectedPlayer.photoUrl}
                radarData={benchmarkRadar}
                stat1={stat1}
                stat2={stat2}
                onClear={handleClear}
                onView={() => setSelectedDetailIdx("benchmark")}
              />
            )}

            {/* Right: loading / error / results */}
            <div className="flex-1 min-w-0 flex flex-col gap-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="w-10 h-10 border-2 border-pp-border border-t-pp-accent rounded-full animate-spin" />
                  <p className="text-xs text-pp-text-tertiary font-mono uppercase tracking-widest">Initialising PulseScore™ analysis…</p>
                </div>
              ) : error ? (
                <div className="p-5 bg-pp-card border border-pp-error/40 rounded-lg">
                  <p className="text-pp-error text-sm font-mono">{error}</p>
                </div>
              ) : result ? (
                <>
                  {/* Results header */}
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-black uppercase tracking-wider text-pp-text-primary">
                        Similarity Analysis: Top Matches
                      </h2>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0 pb-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase text-pp-text-tertiary font-mono tracking-wide">Sorted by:</span>
                        <button className="flex items-center gap-1 text-[11px] font-bold text-pp-accent font-mono hover:underline">
                          PulseScore™ <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="h-3 w-px bg-pp-border" />
                      <span className="text-[10px] font-mono text-pp-text-tertiary">
                        Matches: <span className="text-pp-text-primary font-bold">{result.recommendations.length}</span>
                      </span>
                    </div>
                  </div>

                  {/* Result rows */}
                  <div className="flex flex-col gap-2">
                    {result.recommendations.slice(0, visibleCount).map((rec, idx) => (
                      <ResultRow
                        key={rec.summary.name}
                        name={rec.summary.name}
                        team={rec.summary.team}
                        position={rec.summary.position}
                        age={rec.summary.age}
                        league={rec.summary.league}
                        nation={rec.summary.nation}
                        profile={rec.summary.profile}
                        score={rec.similarityScore ?? SCORE_FALLBACKS[idx] ?? 68}
                        photoUrl={rec.summary.photoUrl}
                        onClick={() => setComparisonIdx(idx)}
                        onView={() => setSelectedDetailIdx(idx)}
                      />
                    ))}
                  </div>

                  {/* Load more */}
                  {visibleCount < result.recommendations.length && (
                    <button
                      onClick={() => setVisibleCount((n) => n + 6)}
                      className="w-full py-3 border border-pp-border hover:border-pp-accent rounded text-[11px] font-bold uppercase tracking-[0.15em] font-mono text-pp-text-tertiary hover:text-pp-accent transition-all"
                    >
                      Load Additional Matches
                    </button>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* ── Status bar ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-1.5 border-t border-pp-border bg-pp-base">
        <div className="flex items-center gap-4">
          <span className="text-[9px] font-mono text-pp-text-tertiary uppercase tracking-widest">
            Engine_Core: <span className="text-pp-success">Active</span>
          </span>
          <span className="text-[9px] font-mono text-pp-text-tertiary">|</span>
          <span className="text-[9px] font-mono text-pp-text-tertiary uppercase tracking-widest">
            Database_Sync: <span className="text-pp-accent">100%</span>
          </span>
        </div>
        <span className="text-[9px] font-mono text-pp-text-tertiary uppercase tracking-widest">
          Scouting Session ID: {SESSION_ID}
        </span>
      </div>

      {/* Player detail modal */}
      {selectedDetailIdx !== null && result && (() => {
        const isBenchmark = selectedDetailIdx === "benchmark";
        const sp = result.selectedPlayer;
        const rec = isBenchmark ? null : result.recommendations[selectedDetailIdx as number];
        const name = isBenchmark ? sp.name : rec?.summary.name ?? "";
        const team = isBenchmark ? sp.team : rec?.summary.team ?? "";
        const league = isBenchmark ? sp.league : rec?.summary.league ?? "";
        const position = isBenchmark ? sp.position : rec?.summary.position ?? "";
        const age = isBenchmark ? sp.age : rec?.summary.age ?? 0;
        const nation = isBenchmark ? sp.nation : rec?.summary.nation;
        const profile = isBenchmark ? sp.profile : rec?.summary.profile ?? "";
        const metrics = rec?.chart.metrics ?? result.recommendations[0]?.chart.metrics ?? [];
        const radarData = metricsToRadar(metrics, isBenchmark);
        const topStats = metrics.slice(0, 5).map((m: ComparisonMetric) => ({
          label: m.label,
          value: (isBenchmark ? m.reference : m.comparison).toFixed(2).replace(/\.?0+$/, ""),
          comparison: "—",
          comparisonType: "neutral" as const,
        }));
        if (!name) return null;
        return (
          <PlayerDetailModal
            name={name}
            team={team}
            league={league}
            position={position}
            age={age}
            nation={nation}
            profile={profile}
            photoUrl={isBenchmark ? sp.photoUrl : rec?.summary.photoUrl}
            clubLogoUrl={isBenchmark ? sp.clubLogoUrl : rec?.summary.clubLogoUrl}
            radarData={radarData}
            topStats={topStats}
            careerHistory={(isBenchmark ? sp.careerHistory : rec?.summary.careerHistory) ?? [
              { team, startYear: 2021, endYear: null, league },
            ]}
            similarPlayers={result.recommendations
              .filter((r) => r.summary.name !== name)
              .slice(0, 4)
              .map((r) => ({ name: r.summary.name, team: r.summary.team, position: r.summary.position, age: r.summary.age, league: r.summary.league, nation: r.summary.nation, styleTag: r.summary.profile, photoUrl: r.summary.photoUrl }))}
            onClose={() => setSelectedDetailIdx(null)}
          />
        );
      })()}

      {/* Comparison modal */}
      {comparisonRec && result && (
        <ComparisonModal
          benchmarkName={result.selectedPlayer.name}
          benchmarkTeam={result.selectedPlayer.team}
          benchmarkPosition={result.selectedPlayer.position}
          benchmarkAge={result.selectedPlayer.age}
          benchmarkLeague={result.selectedPlayer.league}
          benchmarkNation={result.selectedPlayer.nation}
          benchmarkPhotoUrl={result.selectedPlayer.photoUrl}
          benchmarkRadar={metricsToRadar(comparisonRec.chart.metrics, true)}
          selectedName={comparisonRec.summary.name}
          selectedTeam={comparisonRec.summary.team}
          selectedPosition={comparisonRec.summary.position}
          selectedAge={comparisonRec.summary.age}
          selectedLeague={comparisonRec.summary.league}
          selectedNation={comparisonRec.summary.nation}
          selectedPhotoUrl={comparisonRec.summary.photoUrl}
          selectedRadar={metricsToRadar(comparisonRec.chart.metrics, false)}
          stats={comparisonRec.chart.metrics.slice(0, 8).map((m) => {
            const diff = m.comparison - m.reference;
            return {
              metric: m.label,
              benchmarkValue: m.reference.toFixed(2).replace(/\.?0+$/, ""),
              selectedValue: m.comparison.toFixed(2).replace(/\.?0+$/, ""),
              positionAverage: m.positionAverage?.toFixed(2).replace(/\.?0+$/, "") || "—",
              difference: `${diff >= 0 ? "+" : ""}${diff.toFixed(2).replace(/\.?0+$/, "")}`,
              diffType: diff > 0.05 ? "positive" : diff < -0.05 ? "negative" : "neutral",
            };
          })}
          benchmarkProfile={result.selectedPlayer.profile}
          selectedProfile={comparisonRec.summary.profile}
          onClose={() => setComparisonIdx(null)}
          onFindMoreLike={handleFindMoreLike}
          onViewSelectedDetail={() => { setSelectedDetailIdx(comparisonIdx); setComparisonIdx(null); }}
          onViewBenchmarkDetail={() => { setSelectedDetailIdx("benchmark"); setComparisonIdx(null); }}
        />
      )}
    </div>
  );
}
