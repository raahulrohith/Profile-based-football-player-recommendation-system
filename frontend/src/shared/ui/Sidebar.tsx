import type { AppView } from "../types/app";

interface SidebarProps {
  activeView: AppView;
  onChange: (view: AppView) => void;
}

const items: Array<{ id: AppView; label: string; eyebrow: string }> = [
  { id: "benchmark", label: "Benchmark", eyebrow: "Similarity search" },
  { id: "criteria", label: "Criteria", eyebrow: "Filter by profile" },
];

export function Sidebar({ activeView, onChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark">PM</span>
        <div>
          <p className="sidebar__eyebrow">Player Matcher</p>
          <h1>Scouting Desk</h1>
        </div>
      </div>

      <nav className="sidebar__nav" aria-label="Primary">
        {items.map((item) => (
          <button
            key={item.id}
            className={`nav-card ${activeView === item.id ? "nav-card--active" : ""}`}
            onClick={() => onChange(item.id)}
            type="button"
          >
            <span className="nav-card__eyebrow">{item.eyebrow}</span>
            <span className="nav-card__label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar__footer">
        <p>Draft migration</p>
        <span>React + TypeScript front end</span>
      </div>
    </aside>
  );
}
