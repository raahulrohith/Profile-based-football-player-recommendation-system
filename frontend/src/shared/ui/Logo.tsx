import { Target } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded bg-pp-accent/20 flex items-center justify-center">
        <Target className="w-4 h-4 text-pp-accent" />
      </div>
      <span className="text-base font-semibold text-pp-text-primary">PlayerPulse</span>
    </div>
  );
}
