// Detection Log - timestamped history of detected brain commands
import type { DetectedEvent } from "@/hooks/useEEGSimulation";
import { Eye, X, MousePointerClick } from "lucide-react";

interface DetectionLogProps {
  events: DetectedEvent[];
}

const iconMap = {
  select: Eye,
  cancel: X,
  activate: MousePointerClick,
  idle: Eye,
};

const toneMap = {
  select: "text-primary border-primary/30 bg-primary/5",
  cancel: "text-destructive border-destructive/30 bg-destructive/5",
  activate: "text-accent border-accent/30 bg-accent/5",
  idle: "text-muted-foreground border-border bg-muted/20",
};

const labelMap = {
  select: "Select",
  cancel: "Cancel",
  activate: "Activate",
  idle: "Idle",
};

export const DetectionLog = ({ events }: DetectionLogProps) => (
  <div className="panel-elevated">
    <div className="panel-header">
      <span className="panel-title">Detection Log</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {events.length} event{events.length === 1 ? "" : "s"}
      </span>
    </div>
    <div className="p-2 max-h-[280px] overflow-y-auto">
      {events.length === 0 ? (
        <p className="text-xs text-muted-foreground/60 text-center py-8">
          No commands detected yet
        </p>
      ) : (
        <ul className="space-y-1" role="log" aria-live="polite" aria-label="Detected EEG commands">
          {events.map((evt) => {
            const Icon = iconMap[evt.command];
            const tone = toneMap[evt.command];
            return (
              <li
                key={evt.id}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted/40 transition-colors"
              >
                <div
                  className={`w-7 h-7 rounded-md border flex items-center justify-center ${tone}`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{labelMap[evt.command]}</p>
                  <p className="data-value text-[11px] text-muted-foreground">
                    {evt.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                    {evt.optionId && (
                      <span className="ml-2 text-muted-foreground/70">→ {evt.optionId}</span>
                    )}
                  </p>
                </div>
                <span className="data-value text-xs text-muted-foreground">
                  {evt.confidence.toFixed(0)}%
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  </div>
);
