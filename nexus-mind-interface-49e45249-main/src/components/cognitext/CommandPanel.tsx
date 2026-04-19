// Command Detection Panel - decoded brain commands with confidence + timestamp
import { Eye, MousePointerClick, X, Brain } from "lucide-react";

export type BrainCommand = "select" | "cancel" | "activate" | "idle";

interface CommandPanelProps {
  command: BrainCommand;
  confidence: number;
  isConnected: boolean;
  lastDetectedAt?: Date;
}

const cmdMap = {
  select: { label: "Select", desc: "Single blink", icon: Eye, tone: "primary" as const },
  cancel: { label: "Cancel", desc: "Double blink", icon: X, tone: "destructive" as const },
  activate: { label: "Activate", desc: "Sustained focus", icon: MousePointerClick, tone: "accent" as const },
  idle: { label: "Idle", desc: "Awaiting input", icon: Brain, tone: "muted" as const },
};

const toneClasses = {
  primary: { text: "text-primary", bg: "bg-primary/10", border: "border-primary/30", dot: "bg-primary" },
  destructive: { text: "text-destructive", bg: "bg-destructive/10", border: "border-destructive/30", dot: "bg-destructive" },
  accent: { text: "text-accent", bg: "bg-accent/10", border: "border-accent/30", dot: "bg-accent" },
  muted: { text: "text-muted-foreground", bg: "bg-muted/40", border: "border-border", dot: "bg-muted-foreground" },
};

export const CommandPanel = ({ command, confidence, isConnected, lastDetectedAt }: CommandPanelProps) => {
  const cfg = cmdMap[command];
  const tone = toneClasses[cfg.tone];
  const Icon = cfg.icon;

  return (
    <section className="panel-elevated overflow-hidden" aria-label="Brain command detection">
      <div className="panel-header">
        <span className="panel-title">Command Detection</span>
        <div className="flex items-center gap-1.5">
          <span className={`status-dot ${isConnected ? "bg-success" : "bg-muted-foreground/40"}`} aria-hidden />
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {isConnected ? "Active" : "Offline"}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div
          key={command}
          className={`rounded-md border ${tone.border} ${tone.bg} p-4 flex items-center gap-3 motion-safe:transition-all`}
          aria-live="polite"
        >
          <div className={`w-10 h-10 rounded-md flex items-center justify-center ${tone.bg} border ${tone.border}`}>
            <Icon className={`w-5 h-5 ${tone.text}`} strokeWidth={1.75} aria-hidden />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-base font-semibold ${tone.text}`}>{cfg.label}</p>
            <p className="text-xs text-muted-foreground">{cfg.desc}</p>
          </div>
          <div className="text-right">
            {lastDetectedAt && command !== "idle" && (
              <p className="data-value text-[11px] text-muted-foreground">
                {lastDetectedAt.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
            )}
            <span className={`status-dot mt-1 ${tone.dot} ${command !== "idle" ? "motion-safe:animate-pulse" : ""}`} aria-hidden />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
              Confidence
            </span>
            <span className="data-value text-sm font-semibold">
              {confidence.toFixed(1)}<span className="text-muted-foreground font-normal">%</span>
            </span>
          </div>
          <div
            className="h-1 rounded-full bg-muted overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(confidence)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Detection confidence"
          >
            <div
              className="h-full motion-safe:transition-all duration-500 bg-primary"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
