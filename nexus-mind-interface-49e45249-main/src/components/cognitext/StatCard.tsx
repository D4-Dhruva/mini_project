// Compact data readout card
import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  trend?: "up" | "down" | "stable";
}

export const StatCard = ({ label, value, unit, icon }: StatCardProps) => (
  <div className="panel px-4 py-3 flex items-center gap-3">
    {icon && <div className="text-muted-foreground/70">{icon}</div>}
    <div className="flex-1 min-w-0">
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
        {label}
      </p>
      <p className="data-value text-xl font-semibold mt-0.5">
        {value}
        {unit && <span className="text-xs ml-1 text-muted-foreground font-normal">{unit}</span>}
      </p>
    </div>
  </div>
);
