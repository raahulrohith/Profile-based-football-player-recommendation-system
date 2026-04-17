import { useState, useRef, useEffect } from "react";
import { Search, X, Check } from "lucide-react";

export interface Player {
  id: string;
  name: string;
  team: string;
  position: string;
  age: number;
  league: string;
  photo: string;
}

interface SearchInputProps {
  onSelect: (player: Player | null) => void;
  selectedPlayer?: Player | null;
  placeholder?: string;
  options?: string[]; // player name strings from bootstrap
}

export function SearchInput({ onSelect, selectedPlayer, placeholder = "Search player by name...", options = [] }: SearchInputProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [results, setResults] = useState<Player[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (query.length >= 2) {
      const timer = setTimeout(() => {
        const filtered = options
          .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 8)
          .map((name) => ({
            id: name,
            name,
            team: "—",
            position: "—",
            age: 0,
            league: "—",
            photo: "",
          }));
        setResults(filtered);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setResults([]);
    }
  }, [query, options]);

  const handleSelect = (player: Player) => {
    onSelect(player);
    setQuery("");
    setResults([]);
    setIsFocused(false);
  };

  const handleClear = () => {
    onSelect(null);
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelect(results[highlightedIndex]);
    } else if (e.key === "Escape") {
      setResults([]);
      setIsFocused(false);
    }
  };

  const showDropdown = isFocused && results.length > 0 && !selectedPlayer;

  return (
    <div className="relative w-full max-w-2xl">
      <div
        className={`relative flex items-center gap-3 h-12 px-4 bg-pp-card rounded-lg border transition-all ${
          isFocused
            ? "border-pp-accent shadow-[0_0_0_3px_rgba(15,181,214,0.1)]"
            : "border-pp-border"
        }`}
      >
        <Search className="w-5 h-5 text-pp-text-tertiary flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={selectedPlayer ? selectedPlayer.name : query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={!!selectedPlayer}
          className="flex-1 bg-transparent border-none outline-none text-pp-text-primary placeholder:text-pp-text-tertiary text-[15px]"
        />
        {selectedPlayer && (
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 text-pp-success" />
            <button onClick={handleClear} className="p-1 hover:bg-pp-hover rounded transition-colors">
              <X className="w-4 h-4 text-pp-text-tertiary hover:text-pp-text-primary" />
            </button>
          </div>
        )}
      </div>

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-pp-hover border border-pp-border rounded-lg shadow-2xl max-h-80 overflow-y-auto z-50">
          {results.map((player, index) => (
            <button
              key={player.id}
              onClick={() => handleSelect(player)}
              className={`w-full flex items-center gap-3 px-4 py-3 border-b border-pp-border last:border-b-0 transition-colors ${
                index === highlightedIndex ? "bg-pp-card" : "hover:bg-pp-card"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-pp-card border border-pp-border flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-medium text-pp-text-secondary">
                  {player.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </span>
              </div>
              <div className="flex-1 text-left">
                <div className="text-[15px] font-medium text-pp-text-primary">{player.name}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
