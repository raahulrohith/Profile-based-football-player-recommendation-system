import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import * as Slider from "@radix-ui/react-slider";

export interface FilterState {
  positionFamily?: string;
  specificRoles: string[];
  ageRange: [number, number];
  leagues: string[];
  teams: string[];
  playingStyles: string[];
  contractStatus: string[];
}

interface FilterPanelProps {
  filters: FilterState;
  leagueOptions?: string[];
  teamOptions?: string[];
  positionProfiles: Record<string, string[]>;
  onChange: (filters: FilterState) => void;
  onApply: () => void;
  onReset: () => void;
}

const DEFAULT_LEAGUE_OPTIONS = [
  "Premier League",
  "La Liga",
  "Bundesliga",
  "Serie A",
  "Ligue 1",
  "Eredivisie",
  "Liga Portugal",
];
const playingStyles = ["Attacking", "Defensive", "Balanced", "Creative", "Physical", "Technical"];
const contractStatuses = ["Final Year", "2-3 Years", "4+ Years"];
const BIG_FIVE_LEAGUES = ["Premier League", "La Liga", "Bundesliga", "Serie A", "Ligue 1"];

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <div className="flex items-center gap-2 cursor-pointer group" onClick={onChange}>
      <div
        className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition-all flex-shrink-0 ${
          checked ? "border-pp-accent bg-pp-accent" : "border-pp-border group-hover:border-pp-accent"
        }`}
      >
        {checked && (
          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
            <path d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <span className="text-sm text-pp-text-primary select-none">{label}</span>
    </div>
  );
}

export function FilterPanel({
  filters,
  leagueOptions = [],
  teamOptions = [],
  positionProfiles,
  onChange,
  onApply,
  onReset,
}: FilterPanelProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [teamQuery, setTeamQuery] = useState("");
  const positionFamilies = Object.keys(positionProfiles);
  const resolvedLeagueOptions = leagueOptions.length > 0 ? leagueOptions : DEFAULT_LEAGUE_OPTIONS;

  const update = (key: keyof FilterState, value: unknown) => onChange({ ...filters, [key]: value });

  const toggleArray = (key: keyof FilterState, value: string) => {
    const current = (filters[key] as string[]) || [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const roles = filters.positionFamily ? (positionProfiles[filters.positionFamily] ?? []) : [];
  const filteredTeams = useMemo(() => {
    const query = teamQuery.trim().toLowerCase();
    return teamOptions
      .filter((team) => !filters.teams.includes(team))
      .filter((team) => !query || team.toLowerCase().includes(query))
      .slice(0, 8);
  }, [filters.teams, teamOptions, teamQuery]);

  return (
    <div className="w-[280px] h-screen fixed left-0 top-14 bg-pp-base border-r border-pp-border overflow-y-auto pb-6">
      <div className="p-4 space-y-6">

        {/* Position Family */}
        <div>
          <h4 className="text-xs font-semibold uppercase text-pp-text-secondary mb-3">Position Family</h4>
          <div className="space-y-2">
            {positionFamilies.map((pos) => (
              <button
                key={pos}
                onClick={() => onChange({ ...filters, positionFamily: pos, specificRoles: [] })}
                className={`w-full h-11 px-3 rounded-md border text-sm font-medium transition-all text-left ${
                  filters.positionFamily === pos
                    ? "border-pp-accent bg-pp-accent/10 text-pp-accent"
                    : "border-pp-border bg-pp-card text-pp-text-primary hover:bg-pp-hover"
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        {/* Specific Roles */}
        {roles.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase text-pp-text-secondary mb-3">Specific Role</h4>
            <div className="space-y-2">
              {roles.map((role) => (
                <Checkbox
                  key={role}
                  checked={filters.specificRoles.includes(role)}
                  onChange={() => toggleArray("specificRoles", role)}
                  label={role}
                />
              ))}
            </div>
          </div>
        )}

        {/* Age Range */}
        <div>
          <h4 className="text-xs font-semibold uppercase text-pp-text-secondary mb-3">Age Range</h4>
          <div className="px-2">
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-5"
              value={filters.ageRange}
              onValueChange={(v) => update("ageRange", v as [number, number])}
              min={18} max={40} step={1}
            >
              <Slider.Track className="bg-pp-border relative grow rounded-full h-[2px]">
                <Slider.Range className="absolute bg-pp-accent rounded-full h-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-4 h-4 bg-pp-accent rounded-full hover:scale-110 focus:outline-none transition-transform" />
              <Slider.Thumb className="block w-4 h-4 bg-pp-accent rounded-full hover:scale-110 focus:outline-none transition-transform" />
            </Slider.Root>
            <div className="flex justify-between mt-3 gap-2">
              <input type="number" value={filters.ageRange[0]} min={18} max={filters.ageRange[1]}
                onChange={(e) => update("ageRange", [parseInt(e.target.value), filters.ageRange[1]])}
                className="w-[60px] h-8 px-2 bg-pp-card border border-pp-border rounded text-xs font-mono text-center text-pp-text-primary focus:border-pp-accent focus:outline-none"
              />
              <span className="text-xs text-pp-text-tertiary self-center">to</span>
              <input type="number" value={filters.ageRange[1]} min={filters.ageRange[0]} max={40}
                onChange={(e) => update("ageRange", [filters.ageRange[0], parseInt(e.target.value)])}
                className="w-[60px] h-8 px-2 bg-pp-card border border-pp-border rounded text-xs font-mono text-center text-pp-text-primary focus:border-pp-accent focus:outline-none"
              />
            </div>
            <p className="text-xs text-pp-text-tertiary text-center mt-2">
              {filters.ageRange[0]}–{filters.ageRange[1]} years
            </p>
          </div>
        </div>

        {/* Leagues */}
        <div>
          <h4 className="text-xs font-semibold uppercase text-pp-text-secondary mb-3">Leagues</h4>
          <div className="space-y-2">
            {resolvedLeagueOptions.map((league) => (
              <Checkbox
                key={league}
                checked={filters.leagues.includes(league)}
                onChange={() => toggleArray("leagues", league)}
                label={league}
              />
            ))}
          </div>
          <div className="flex gap-3 mt-3">
            <button onClick={() => update("leagues", resolvedLeagueOptions)} className="text-xs text-pp-accent hover:underline">All</button>
            <span className="text-pp-border">|</span>
            <button
              onClick={() => update("leagues", resolvedLeagueOptions.filter((league) => BIG_FIVE_LEAGUES.includes(league)))}
              className="text-xs text-pp-accent hover:underline"
            >
              Big 5
            </button>
          </div>
        </div>

        {/* Teams */}
        <div>
          <h4 className="text-xs font-semibold uppercase text-pp-text-secondary mb-3">Teams</h4>
          <input
            value={teamQuery}
            onChange={(e) => setTeamQuery(e.target.value)}
            placeholder="Search teams..."
            className="w-full h-10 px-3 bg-pp-card border border-pp-border rounded-md text-sm text-pp-text-primary placeholder:text-pp-text-tertiary focus:border-pp-accent focus:outline-none"
          />
          {filters.teams.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {filters.teams.map((team) => (
                <button
                  key={team}
                  onClick={() => toggleArray("teams", team)}
                  className="px-2.5 py-1 bg-pp-accent/10 border border-pp-accent/30 rounded text-xs text-pp-accent hover:bg-pp-accent/15 transition-colors"
                >
                  {team} ×
                </button>
              ))}
            </div>
          )}
          {filteredTeams.length > 0 && (
            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto pr-1">
              {filteredTeams.map((team) => (
                <Checkbox
                  key={team}
                  checked={filters.teams.includes(team)}
                  onChange={() => toggleArray("teams", team)}
                  label={team}
                />
              ))}
            </div>
          )}
          {teamOptions.length === 0 && (
            <p className="mt-3 text-xs text-pp-text-tertiary">Team list unavailable until bootstrap data loads.</p>
          )}
        </div>

        {/* Advanced */}
        <div>
          <button
            onClick={() => setAdvancedOpen(!advancedOpen)}
            className="flex items-center justify-between w-full text-xs font-semibold uppercase text-pp-text-secondary hover:text-pp-text-primary transition-colors"
          >
            Advanced
            {advancedOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {advancedOpen && (
            <div className="mt-3 space-y-4">
              <div>
                <h5 className="text-xs text-pp-text-tertiary mb-2">Playing Style</h5>
                <div className="space-y-2">
                  {playingStyles.map((style) => (
                    <Checkbox
                      key={style}
                      checked={filters.playingStyles.includes(style)}
                      onChange={() => toggleArray("playingStyles", style)}
                      label={style}
                    />
                  ))}
                </div>
              </div>
              <div>
                <h5 className="text-xs text-pp-text-tertiary mb-2">Contract Status</h5>
                <div className="space-y-2">
                  {contractStatuses.map((status) => (
                    <Checkbox
                      key={status}
                      checked={filters.contractStatus.includes(status)}
                      onChange={() => toggleArray("contractStatus", status)}
                      label={status}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-2">
          <button
            onClick={onApply}
            className="w-full h-11 bg-pp-accent text-white font-semibold rounded-md hover:bg-pp-accent/90 active:scale-[0.98] transition-all"
          >
            Apply Filters
          </button>
          <button onClick={onReset} className="w-full text-xs text-pp-text-tertiary hover:text-pp-accent transition-colors">
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
}
