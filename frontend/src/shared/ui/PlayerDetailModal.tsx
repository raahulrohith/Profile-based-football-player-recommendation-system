import { useEffect, useRef, useState } from "react";
import { X, Calendar } from "lucide-react";
import { RadarChart } from "./RadarChart";
import { PlayerCard } from "./PlayerCard";
import { fullNationName } from "../utils/nationNames";
import { nationFlagEmoji } from "../utils/nationFlags";
import { displayName, fullPosition } from "../utils/playerUtils";

interface StatEntry {
  label: string;
  value: string;
  comparison: string;
  comparisonType: "positive" | "negative" | "neutral";
}

interface CareerEntry {
  team: string;
  startYear: number;
  endYear: number | null;
  league: string | null;
}

interface SimilarPlayerEntry {
  name: string;
  team: string;
  position: string;
  age: number;
  league: string;
  nation?: string;
  styleTag?: string;
  photoUrl?: string;
}

interface PlayerDetailModalProps {
  name: string;
  team: string;
  league: string;
  position: string;
  age: number;
  nation?: string;
  profile?: string;
  photoUrl?: string;
  clubLogoUrl?: string;
  radarData: { label: string; value: number }[];
  topStats: StatEntry[];
  careerHistory: CareerEntry[];
  similarPlayers?: SimilarPlayerEntry[];
  onClose: () => void;
}

export function PlayerDetailModal({
  name, team, league, position, age, nation, profile, photoUrl, clubLogoUrl, radarData,
  topStats, careerHistory, similarPlayers = [], onClose,
}: PlayerDetailModalProps) {
  const dn = displayName(name);
  const initials = dn.split(" ").map((n) => n[0]).join("").slice(0, 2);
  const [imgError, setImgError] = useState(false);
  const showPhoto = !!photoUrl && !imgError;
  const [careerTab, setCareerTab] = useState<"clubs" | "international">("clubs");
  const scrollRef = useRef<HTMLDivElement>(null);

  const isNationalTeam = (team: string) =>
    /national|men's team|women's team/i.test(team);
  const isYouthTeam = (team: string) =>
    /under[-\s]?\d+|U\d{2}|youth|reserve|B\s*team/i.test(team);

  const clubHistory = careerHistory.filter((e) => !isNationalTeam(e.team) && !isYouthTeam(e.team));
  const intlHistory = careerHistory.filter((e) => isNationalTeam(e.team) && !isYouthTeam(e.team));

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [name]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-pp-base/90 backdrop-blur-sm overflow-y-auto"
      ref={scrollRef}
    >
      {/* Backdrop — clicking outside the card closes the modal */}
      <div
        className="flex items-start justify-center min-h-full p-4 py-8"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div
          className="w-full max-w-5xl bg-pp-card border border-pp-border rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >

          {/* Hero header */}
          <div className="flex items-center gap-5 p-6 border-b border-pp-border bg-gradient-to-br from-pp-hover/40 via-pp-card to-pp-card rounded-t-lg relative">
            <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-pp-hover hover:bg-pp-hover/80 rounded-lg transition-colors">
              <X className="w-5 h-5 text-pp-text-secondary hover:text-pp-text-primary" />
            </button>

            {/* Rounded-rect avatar */}
            <div className="w-40 h-56 rounded-xl overflow-hidden border border-pp-border flex-shrink-0 flex items-center justify-center bg-pp-hover shadow-lg">
              {showPhoto ? (
                <img src={photoUrl} alt={dn} onError={() => setImgError(true)} className="w-full h-full object-cover object-top" />
              ) : (
                <span className="text-4xl font-bold text-pp-text-tertiary/40">{initials}</span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 pr-10">
              <h1 className="text-2xl font-bold text-pp-text-primary mb-3">{dn}</h1>
              {/* Badges row */}
              <div className="flex flex-wrap gap-2 mb-3">
                {/* Club badge */}
                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-pp-hover border border-pp-border rounded-lg text-xs font-semibold text-pp-text-secondary">
                  <span className="w-5 h-5 rounded overflow-hidden bg-pp-card border border-pp-border flex items-center justify-center flex-shrink-0">
                    {clubLogoUrl ? (
                      <img src={clubLogoUrl} alt={team} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-[9px] font-bold text-pp-text-tertiary">
                        {team.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </span>
                  {team}
                </span>
                {/* Nation badge with flag emoji */}
                {nation && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 bg-pp-hover border border-pp-border rounded-lg text-xs font-semibold text-pp-text-secondary">
                    <span className="text-base leading-none">{nationFlagEmoji(nation)}</span>
                    {fullNationName(nation)}
                  </span>
                )}
                <span className="px-3 py-1.5 bg-pp-hover border border-pp-border rounded-lg text-xs font-semibold text-pp-text-secondary">
                  {fullPosition(position)}
                </span>
                <span className="px-3 py-1.5 bg-pp-hover border border-pp-border rounded-lg text-xs font-semibold text-pp-text-secondary">
                  {league}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-pp-text-tertiary">
                <span>{age} years old</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Contract: —</span>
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
                {profile && (
                  <div>
                    <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-3">Playing Style</h3>
                    <span className="inline-block px-3 py-1.5 bg-pp-accent/10 border border-pp-accent/30 rounded text-xs text-pp-accent font-medium">
                      {profile}
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary">Career History</h3>
                    <div className="flex gap-1">
                      {(["clubs", "international"] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setCareerTab(tab)}
                          className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-colors ${
                            careerTab === tab
                              ? "bg-pp-accent/15 border border-pp-accent/40 text-pp-accent"
                              : "bg-pp-hover border border-pp-border text-pp-text-tertiary hover:text-pp-text-secondary"
                          }`}
                        >
                          {tab === "clubs" ? "Clubs" : "International"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {(careerTab === "clubs" ? clubHistory : intlHistory).map((entry, i) => (
                      <div key={i} className="flex items-center gap-3 bg-pp-hover/50 rounded-lg p-3">
                        <div className="w-8 h-8 rounded-full bg-pp-card border border-pp-border flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] font-medium text-pp-text-tertiary">
                            {entry.team.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-pp-text-primary">{entry.team}</p>
                          <p className="text-xs text-pp-text-tertiary">
                            {entry.startYear}–{entry.endYear ?? "Present"}{entry.league ? ` • ${entry.league}` : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                    {(careerTab === "clubs" ? clubHistory : intlHistory).length === 0 && (
                      <p className="text-xs text-pp-text-tertiary italic px-1">No data available</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase text-pp-text-tertiary mb-3">Media & Resources</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {["Match Highlights", "Scout Notes"].map((item) => (
                      <button key={item} disabled title="Coming soon"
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
                      nation={p.nation}
                      styleTag={p.styleTag}
                      photoUrl={p.photoUrl}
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
    </div>
  );
}
