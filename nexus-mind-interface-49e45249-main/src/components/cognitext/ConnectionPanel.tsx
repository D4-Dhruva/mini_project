// Connection Panel - EEG headset connection status
import { Power, Activity, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConnectionPanelProps {
  isConnected: boolean;
  onToggle: () => void;
}

export const ConnectionPanel = ({ isConnected, onToggle }: ConnectionPanelProps) => (
  <div className="panel-elevated px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
    <div className="flex items-center gap-4">
      <div
        className={`w-11 h-11 rounded-md flex items-center justify-center border ${
          isConnected ? "border-primary/40 bg-primary/10" : "border-border bg-muted/30"
        }`}
      >
        {isConnected ? (
          <Activity className="w-5 h-5 text-primary" strokeWidth={1.75} />
        ) : (
          <WifiOff className="w-5 h-5 text-muted-foreground" strokeWidth={1.75} />
        )}
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
          EEG Headset
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`status-dot ${isConnected ? "bg-success animate-pulse" : "bg-muted-foreground/40"}`} />
          <p className={`text-base font-semibold ${isConnected ? "text-foreground" : "text-muted-foreground"}`}>
            {isConnected ? "Connected" : "Disconnected"}
          </p>
        </div>
      </div>
    </div>

    <div className="flex items-center gap-3">
      {isConnected && (
        <div className="hidden sm:flex flex-col items-end text-right">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Channel</span>
          <span className="data-value text-sm">FP1 / FP2</span>
        </div>
      )}
      <Button
        onClick={onToggle}
        variant={isConnected ? "outline" : "default"}
        className={`gap-2 font-medium ${
          isConnected
            ? "border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        }`}
      >
        <Power className="w-4 h-4" strokeWidth={2} />
        {isConnected ? "Disconnect" : "Connect"}
      </Button>
    </div>
  </div>
);
