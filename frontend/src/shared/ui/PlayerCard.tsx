import { useState } from "react";

interface PlayerCardProps {
  name: string;
  team: string;
  position: string;
  age: number;
  league: string;
  styleTag?: string;
  similarityScore?: number;
  onClick?: () => void;
  onCompare?: () => void;
  showCompareButton?: boolean;
}

export function PlayerCard({
  name, team, position, age, league, styleTag, similarityScore,
  onClick, onCompare, showCompareButton = true,
}: PlayerCardProps) {
  const [hovered, setIsHovered] = useState(false);
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2);

  return (
    <div
      className="group relative w-full h-[280px] bg-pp-card border border-pp-border rounded-lg overflow-hidden cursor-pointer transition-all hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:border-pp-border/80"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Image section */}
      <div className="relative h-[160px] bg-gradient-to-br from-pp-hover via-pp-card to-pp-base">
        <div className="absolute inset-0 bg-gradient-to-t from-pp-card via-pp-card/50 to-transparent" />

        {/* Position tag */}
        <div className="absolute top-3 left-3 px-2 py-1 bg-pp-accent/20 border border-pp-accent rounded text-xs font-semibold text-pp-accent">
          {position}
        </div>

        {/* Team badge */}
        <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-pp-card border border-pp-border flex items-center justify-center">
          <span className="text-[10px] font-medium text-pp-text-tertiary">
            {team.split(" ").map((w) => w[0]).join("").slice(0, 2)}
          </span>
        </div>

        {/* Similarity badge */}
        {similarityScore !== undefined && (
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-pp-success/20 border border-pp-success rounded-full">
            <span className="text-xs font-mono font-semibold text-pp-success">
              {similarityScore}% Match
            </span>
          </div>
        )}

        {/* Initials */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl font-bold text-pp-text-tertiary/20">{initials}</div>
        </div>
      </div>

      {/* Content section */}
      <div className="relative h-[120px] p-3 flex flex-col">
        <h3 className="text-[15px] font-semibold text-pp-text-primary truncate">{name}</h3>
        <p className="text-[13px] text-pp-text-tertiary truncate mt-0.5">{team}</p>
        <div className="text-xs text-pp-text-tertiary mt-1.5">
          {age} yrs | {position} | {league.split(" ")[0]}
        </div>
        {styleTag && (
          <div className="mt-auto">
            <span className="inline-block px-2 py-1 bg-pp-accent/10 border border-pp-accent/30 rounded text-xs text-pp-accent">
              {styleTag}
            </span>
          </div>
        )}
      </div>

      {/* Compare button on hover */}
      {showCompareButton && hovered && onCompare && (
        <button
          onClick={(e) => { e.stopPropagation(); onCompare(); }}
          className="absolute bottom-3 right-3 px-3 py-1.5 bg-pp-accent text-white text-sm font-medium rounded hover:bg-pp-accent/90 transition-colors shadow-lg z-10"
        >
          Compare
        </button>
      )}
    </div>
  );
}
