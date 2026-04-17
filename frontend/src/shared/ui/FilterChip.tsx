import { X } from "lucide-react";

interface FilterChipProps {
  label: string;
  onRemove: () => void;
}

export function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-pp-card border border-pp-border rounded-full text-sm text-pp-text-primary hover:border-pp-accent transition-colors group">
      <span>{label}</span>
      <button
        onClick={onRemove}
        className="p-0.5 rounded-full hover:bg-pp-hover transition-colors"
      >
        <X className="w-3 h-3 text-pp-text-tertiary group-hover:text-pp-accent" />
      </button>
    </div>
  );
}
