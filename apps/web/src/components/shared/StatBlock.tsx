import type { ReactNode } from "react";

export function StatBlock({
  label,
  value,
  icon,
  unit,
}: {
  label: string;
  value: string | number;
  icon?: ReactNode;
  unit?: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-card/40 p-4">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-display text-3xl font-black leading-none">{value}</span>
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}
