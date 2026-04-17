import type { AppView } from "../types/app";

interface TopNavProps {
  activeView: AppView;
  onChange: (view: AppView) => void;
}

const items: Array<{ id: AppView; label: string; eyebrow: string }> = [
  { id: "benchmark", label: "Benchmark", eyebrow: "Similarity search" },
  { id: "criteria", label: "Criteria", eyebrow: "Filter by profile" },
];

export function TopNav({ activeView, onChange }: TopNavProps) {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__brand-mark">PM</span>
        <div>
          <p className="topbar__eyebrow">Player Matcher</p>
          <h1>Scouting Desk</h1>
        </div>
      </div>

      <nav className="topbar__nav" aria-label="Primary">
        {items.map((item) => (
          <button
            key={item.id}
            className={`topbar__tab ${activeView === item.id ? "topbar__tab--active" : ""}`}
            onClick={() => onChange(item.id)}
            type="button"
          >
            <span className="topbar__tab-eyebrow">{item.eyebrow}</span>
            <span className="topbar__tab-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}
