import { useId, useMemo, useState } from "react";

interface TeamPickerProps {
  options: string[];
  selectedTeams: string[];
  onChange: (teams: string[]) => void;
}

export function TeamPicker({ options, selectedTeams, onChange }: TeamPickerProps) {
  const [query, setQuery] = useState("");
  const listId = useId();

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return options
      .filter((option) => !selectedTeams.includes(option))
      .filter((option) => !trimmed || option.toLowerCase().includes(trimmed))
      .slice(0, 12);
  }, [options, query, selectedTeams]);

  const addTeam = (team: string) => {
    const match = options.find((option) => option.toLowerCase() === team.trim().toLowerCase());
    if (!match || selectedTeams.includes(match)) {
      return;
    }

    onChange([...selectedTeams, match]);
    setQuery("");
  };

  const removeTeam = (team: string) => {
    onChange(selectedTeams.filter((item) => item !== team));
  };

  return (
    <div className="field-group">
      <label htmlFor={listId}>Teams</label>
      <input
        id={listId}
        className="input"
        list={`${listId}-teams`}
        placeholder="Type a team name and choose from the list"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <datalist id={`${listId}-teams`}>
        {filteredOptions.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
      <div className="picker-actions">
        <button className="button button--secondary" type="button" onClick={() => addTeam(query)}>
          Add team
        </button>
        <p className="field-helper">
          {selectedTeams.length > 0 ? `${selectedTeams.length} team filters selected` : "No team filters selected"}
        </p>
      </div>
      {selectedTeams.length > 0 ? (
        <div className="chip-row">
          {selectedTeams.map((team) => (
            <button key={team} className="chip chip--active" type="button" onClick={() => removeTeam(team)}>
              {team} ×
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
