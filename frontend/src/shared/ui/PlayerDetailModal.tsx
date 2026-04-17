import { X, Calendar } from "lucide-react";
import { RadarChart } from "./RadarChart";
import { PlayerCard } from "./PlayerCard";

interface StatEntry {
  label: string;
  value: string;
  comparison: string;
  comparisonType: "positive" | "negative" | "neutral";
}

interface CareerEntry {
  team: string;
  years: string;
  league: string;
}

interface SimilarPlayerEntry {
  name: string;
  team: string;
  position: string;
  age: number;
  league: string;
  styleTag?: string;
}

interface PlayerDetailModalProps {
  name: string;
  team: string;
  league: string;
  position: string;
  age: number;
  nation?: string;
  profile?: string;
  radarData: { label: string; value: number }[];
  topStats: StatEntry[];
  careerHistory: CareerEntry[];
  similarPlayers?: SimilarPlayerEntry[];
  onClose: () => void;
}

export function PlayerDetailModal({
  name, team, league, position, age, profile, radarData,
  topStats, careerHistory, similarPlayers = [], onClose,
}: PlayerDetailModalProps) {
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-pp-base/95 backdrop-blur-sm overflow-y-auto p-4">
      <div className="w-full max-w-5xl bg-pp-card border border-pp-border rounded-lg shadow-2xl my-8">

        {/* Hero header */}
        <div className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 bg-pp-card/80 hover:bg-pp-hover rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-pp-text-secondary hover:text-pp-text-primary" />
          </button>

          <div className="relative h-64 bg-gradient-to-br from-pp-hover via-pp-card to-pp-base rounded-t-lg">
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-pp-card to-transparent p-6">
              <div className="flex items-end gap-6">
                <div className="w-32 h-32 rounded-lg bg-pp-card border border-pp-border flex items-center justify-center">
                  <span className="text-4xl font-bold text-pp-text-tertiary/40">{initials}</span>
                </div>
                <div className="flex-1 pb-2">
                  <h1 className="text-3xl font-bold text-pp-text-primary mb-2">{name}</h1>
                  <div className="flex items-center gap-3 text-sm text-pp-text-secondary mb-1">
                    <span>{team}</span><span>•</span><span>{position}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-pp-text-tertiary">
                    <span>{age} years</span><span>•</span><span>{league}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="px-3 py-1.5 bg-pp-hover border border-pp-border rounded-lg text-xs text-pp-text-secondary flex items-center gap-1">
                    <Calendar className="w-3 h-3" /><span>Contract: —</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">

          {/* Key stats */}
          <div>
            <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-4">
              Key Statistics vs. Position Average
            </h3>
            <div className="grid grid-cols-5 gap-3">
              {topStats.map((stat, i) => (
                <div key={i} className="bg-pp-hover/50 rounded-lg p-3">
                  <p className="text-xs text-pp-text-tertiary mb-1">{stat.label}</p>
                  <p className="text-lg font-mono font-semibold text-pp-text-primary mb-1">{stat.value}</p>
                  <p className={`text-xs font-mono font-semibold ${
                    stat.comparisonType === "positive" ? "text-pp-success"
                    : stat.comparisonType === "negative" ? "text-pp-error"
                    : "text-pp-text-tertiary"
                  }`}>
                    {stat.comparison} vs avg
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Radar + career */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-4">
                Player Profile vs. Peer Average
              </h3>
              <div className="bg-pp-hover/30 rounded-lg p-6 flex justify-center">
                <RadarChart data={radarData} size={300} />
              </div>
            </div>

            <div className="space-y-5">
              {/* Style tag */}
              {profile && (
                <div>
                  <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-3">Playing Style</h3>
                  <span className="inline-block px-3 py-1.5 bg-pp-accent/10 border border-pp-accent/30 rounded text-xs text-pp-accent font-medium">
                    {profile}
                  </span>
                </div>
              )}

              {/* Career history */}
              <div>
                <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-3">Career History</h3>
                <div className="space-y-2">
                  {careerHistory.map((entry, i) => (
                    <div key={i} className="flex items-center gap-3 bg-pp-hover/50 rounded-lg p-3">
                      <div className="w-8 h-8 rounded-full bg-pp-card border border-pp-border flex items-center justify-center flex-shrink-0">
                        <span className="text-[10px] font-medium text-pp-text-tertiary">
                          {entry.team.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-pp-text-primary">{entry.team}</p>
                        <p className="text-xs text-pp-text-tertiary">{entry.years} • {entry.league}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Media placeholders */}
              <div>
                <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-3">Media & Resources</h3>
                <div className="grid grid-cols-2 gap-2">
                  {["Match Highlights", "Scout Notes"].map((item) => (
                    <button key={item} disabled
                      title="Coming soon"
                      className="px-3 py-2 bg-pp-hover/50 border border-pp-border rounded text-xs text-pp-text-tertiary opacity-40 cursor-not-allowed"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Similar players */}
          {similarPlayers.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-4">Similar Players</h3>
              <div className="grid grid-cols-4 gap-3">
                {similarPlayers.slice(0, 4).map((p, i) => (
                  <PlayerCard
                    key={i}
                    name={p.name}
                    team={p.team}
                    position={p.position}
                    age={p.age}
                    league={p.league}
                    styleTag={p.styleTag}
                    showCompareButton={false}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-pp-border px-6 py-4 flex gap-3">
          <button disabled className="flex-1 h-11 bg-pp-hover border border-pp-border text-pp-text-primary font-medium rounded-lg opacity-40 cursor-not-allowed">
            Add to Shortlist
          </button>
          <button onClick={onClose} className="flex-1 h-11 bg-pp-accent hover:bg-pp-accent/90 text-white font-semibold rounded-lg transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
