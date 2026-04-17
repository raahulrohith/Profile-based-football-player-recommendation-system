import { useEffect, useState } from "react";

import { BenchmarkPage } from "../features/benchmark/BenchmarkPage";
import { CriteriaPage } from "../features/criteria/CriteriaPage";
import { loadAppBootstrap } from "../shared/api/mockApi";
import type { AppBootstrap, AppView } from "../shared/types/app";
import { NavBar } from "../shared/ui/NavBar";

export function App() {
  const [activeView, setActiveView] = useState<AppView>("benchmark");
  const [bootstrap, setBootstrap] = useState<AppBootstrap | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAppBootstrap()
      .then((data) => {
        setBootstrap(data);
        setError(null);
      })
      .catch(() => {
        setError("Backend not reachable. Start `python -m backend.server` to load the full dataset.");
      });
  }, []);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-pp-base">
        <div className="max-w-md p-6 bg-pp-card border border-pp-error/40 rounded-lg text-center">
          <p className="text-pp-error text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!bootstrap) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-pp-base gap-4 flex-col">
        <div className="w-10 h-10 border-2 border-pp-border border-t-pp-accent rounded-full animate-spin" />
        <p className="text-pp-text-secondary text-sm">Loading workspace…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pp-base">
      <NavBar activeView={activeView} onChange={setActiveView} />
      {activeView === "benchmark" ? (
        <BenchmarkPage bootstrap={bootstrap} />
      ) : (
        <CriteriaPage bootstrap={bootstrap} />
      )}
    </div>
  );
}
