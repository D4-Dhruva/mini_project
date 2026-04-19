// System Health Strip - shows pipeline stages and connection state
import { Wifi, WifiOff, Loader2, CircleAlert, Activity } from "lucide-react";
import type { SystemStatus, SignalQuality } from "@/hooks/useEEGSimulation";

interface SystemHealthProps {
  status: SystemStatus;
  signalQuality: SignalQuality;
}

const statusConfig: Record<
  SystemStatus,
  { label: string; tone: string; Icon: typeof Wifi; pulse: boolean }
> = {
  idle: { label: "Idle", tone: "text-muted-foreground", Icon: WifiOff, pulse: false },
  connecting: { label: "Connecting", tone: "text-warning", Icon: Loader2, pulse: true },
  connected: { label: "Connected", tone: "text-success", Icon: Wifi, pulse: false },
  processing: { label: "Processing", tone: "text-primary", Icon: Activity, pulse: true },
  error: { label: "Error", tone: "text-destructive", Icon: CircleAlert, pulse: false },
};

const qualityConfig: Record<SignalQuality, { label: string; bars: number; tone: string }> = {
  none: { label: "No Signal", bars: 0, tone: "text-muted-foreground" },
  poor: { label: "Poor", bars: 1, tone: "text-destructive" },
  fair: { label: "Fair", bars: 2, tone: "text-warning" },
  good: { label: "Good", bars: 3, tone: "text-primary" },
  excellent: { label: "Excellent", bars: 4, tone: "text-success" },
};

const stages = ["Acquire", "Filter", "Detect"] as const;

export const SystemHealth = ({ status, signalQuality }: SystemHealthProps) => {
  const cfg = statusConfig[status];
  const qual = qualityConfig[signalQuality];
  const Icon = cfg.Icon;
  const isLive = status === "connected" || status === "processing";

  return (
    <div className="panel px-5 py-3 flex items-center justify-between gap-6 flex-wrap">
      {/* Status */}
      <div className="flex items-center gap-2.5">
        <Icon
          className={`w-4 h-4 ${cfg.tone} ${cfg.pulse ? "animate-spin" : ""}`}
          strokeWidth={2}
          style={cfg.pulse && status === "processing" ? { animation: "pulse 1.4s infinite" } : undefined}
        />
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
            System
          </p>
          <p className={`text-sm font-semibold ${cfg.tone}`}>{cfg.label}</p>
        </div>
      </div>

      {/* Pipeline */}
      <div className="flex items-center gap-2 flex-1 min-w-[200px] justify-center">
        {stages.map((stage, i) => (
          <div key={stage} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${
                isLive
                  ? "border-primary/30 bg-primary/5 text-primary"
                  : "border-border bg-muted/30 text-muted-foreground"
              }`}
            >
              <span className={`status-dot ${isLive ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
              {stage}
            </div>
            {i < stages.length - 1 && (
              <div className={`w-4 h-px ${isLive ? "bg-primary/40" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Signal quality bars */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-end gap-0.5 h-4">
          {[1, 2, 3, 4].map((bar) => (
            <div
              key={bar}
              className={`w-1 rounded-sm transition-colors ${
                bar <= qual.bars ? "bg-current" : "bg-muted"
              } ${qual.tone}`}
              style={{ height: `${25 * bar}%` }}
            />
          ))}
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
            Signal
          </p>
          <p className={`text-sm font-semibold ${qual.tone}`}>{qual.label}</p>
        </div>
      </div>
    </div>
  );
};
