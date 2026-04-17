import { X } from "lucide-react";
import { RadarChart } from "./RadarChart";

interface BenchmarkPanelProps {
  playerName: string;
  team: string;
  league: string;
  position: string;
  age: number;
  profile: string;
  radarData: { label: string; value: number }[];
  stat1?: { label: string; value: string };
  stat2?: { label: string; value: string };
  onClear: () => void;
}

export function BenchmarkPanel({
  playerName, team, league, position, age, profile, radarData,
  stat1 = { label: "Position", value: position },
  stat2 = { label: "Age", value: String(age) },
  onClear,
}: BenchmarkPanelProps) {
  const initials = playerName.split(" ").map((n) => n[0]).join("").slice(0, 2);
  const styleTags = profile !== "—" ? profile.split(/[,/]/).map((s) => s.trim()).slice(0, 3) : [];

  return (
    <div className="w-[300px] flex-shrink-0 bg-pp-card border border-pp-border rounded-lg overflow-hidden">

      {/* Photo hero */}
      <div className="relative h-[260px] bg-[#0A0E14] overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)", backgroundSize: "24px 24px" }}
        />
        {/* Diagonal accent line */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-10 top-0 w-[2px] h-full bg-gradient-to-b from-transparent via-pp-accent/30 to-transparent rotate-12 origin-top" />
        </div>
        {/* Large initials */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[120px] font-black text-pp-text-primary/5 leading-none select-none tracking-tighter">
            {initials}
          </span>
        </div>
        {/* Bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-pp-card via-pp-card/80 to-transparent" />
        {/* Player name overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h2 className="text-xl font-black uppercase text-pp-text-primary tracking-wide leading-tight mb-1">
            {playerName.toUpperCase()}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 bg-pp-accent/20 border border-pp-accent/40 rounded text-[10px] font-semibold text-pp-accent uppercase tracking-wide">
              {team}
            </span>
            <span className="text-[11px] text-pp-text-tertiary font-mono">
              {league}
            </span>
          </div>
        </div>
        {/* Clear button */}
        <button
          onClick={onClear}
          className="absolute top-3 right-3 w-7 h-7 bg-pp-base/60 hover:bg-pp-hover border border-pp-border/50 rounded flex items-center justify-center transition-colors backdrop-blur-sm"
        >
          <X className="w-3.5 h-3.5 text-pp-text-tertiary" />
        </button>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 border-b border-pp-border">
        {[stat1, stat2].map(({ label, value }) => (
          <div key={label} className="px-4 py-3 border-r border-pp-border last:border-r-0">
            <p className="text-[10px] font-semibold uppercase text-pp-text-tertiary tracking-widest mb-1 font-mono">{label}</p>
            <p className="text-2xl font-black text-pp-accent font-mono">{value || "—"}</p>
          </div>
        ))}
      </div>

      {/* Radar chart */}
      <div className="px-3 pt-4 pb-2 flex justify-center">
        <RadarChart data={radarData} size={240} />
      </div>

      {/* Style tags */}
      {styleTags.length > 0 && (
        <div className="px-4 pb-4 flex flex-wrap gap-1.5">
          {styleTags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 bg-pp-hover border border-pp-border rounded text-[10px] font-bold uppercase text-pp-text-secondary tracking-wider"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
