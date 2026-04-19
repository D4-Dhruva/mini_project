// Cognitext - Neuro-driven Human Computer Interface
// Production-grade EEG-based assistive system dashboard.
//
// Architecture:
//   - All simulation/state logic lives in `useEEGSimulation` (hardware-swappable).
//   - This page is a thin composition layer wiring data to presentational components.
import { useEffect, useMemo, useState } from "react";
import { Brain, Zap, Filter, Activity, Cpu } from "lucide-react";
import { EEGWaveform } from "@/components/cognitext/EEGWaveform";
import { StatCard } from "@/components/cognitext/StatCard";
import { CommandPanel } from "@/components/cognitext/CommandPanel";
import { AssistiveControls } from "@/components/cognitext/AssistiveControls";
import { DeviceControl, DeviceState } from "@/components/cognitext/DeviceControl";
import { MindToText } from "@/components/cognitext/MindToText";
import { ConnectionPanel } from "@/components/cognitext/ConnectionPanel";
import { SystemHealth } from "@/components/cognitext/SystemHealth";
import { DetectionLog } from "@/components/cognitext/DetectionLog";
import { useEEGSimulation } from "@/hooks/useEEGSimulation";
import { toast } from "sonner";

const Index = () => {
  const [devices, setDevices] = useState<DeviceState>({ led: false, buzzer: false, motor: false });
  const [clock, setClock] = useState(new Date());

  // Live clock for header
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Centralized EEG simulation
  const eeg = useEEGSimulation({
    onSelect: (_id, label) =>
      toast.success(`Selected: ${label}`, { description: "Single blink detected" }),
    onCancel: () => toast("Cancelled", { description: "Double blink detected" }),
    onActivate: () => toast("Focus engaged", { description: "Sustained focus detected" }),
  });

  // Most recent non-idle event for command panel timestamp
  const lastNonIdleEvent = useMemo(
    () => eeg.events.find((e) => e.command !== "idle"),
    [eeg.events]
  );

  const toggleDevice = (key: keyof DeviceState) => {
    setDevices((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      toast(next[key] ? `${key.toUpperCase()} activated` : `${key.toUpperCase()} deactivated`, {
        description: `Device command executed`,
      });
      return next;
    });
  };

  const toggleConnection = () => {
    if (eeg.isConnected) {
      eeg.disconnect();
      toast("EEG headset disconnected", { description: "Session ended" });
    } else {
      eeg.connect();
      toast.success("Initializing EEG link", { description: "Establishing handshake…" });
    }
  };

  const handleManualSelect = (i: number) => {
    if (!eeg.manualCycle(i)) {
      toast.error("Connect EEG device first");
    }
  };

  return (
    <div className="min-h-screen grid-pattern">
      {/* Top Bar */}
      <header
        className="border-b border-border bg-card/40 backdrop-blur-md sticky top-0 z-10"
        role="banner"
      >
        <div className="container max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Brain className="w-4 h-4 text-primary" strokeWidth={2} aria-hidden />
            </div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-base font-semibold tracking-tight">Cognitext</h1>
              <span className="hidden sm:inline text-xs text-muted-foreground">
                Neuro-driven HCI
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 text-xs">
              <span
                className={`status-dot ${
                  eeg.isConnected ? "bg-success motion-safe:animate-pulse" : "bg-muted-foreground/40"
                }`}
                aria-hidden
              />
              <span className="text-muted-foreground uppercase tracking-wider text-[10px]">
                {eeg.isConnected ? "System Online" : "System Offline"}
              </span>
            </div>
            <div className="data-value text-xs text-muted-foreground" aria-label="System time">
              {clock.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-6 py-6 space-y-5" role="main">
        {/* Page header */}
        <div className="flex items-end justify-between flex-wrap gap-2 pb-1">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground font-medium mb-1">
              Operator Console
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">Real-time Monitoring</h2>
          </div>
          <p className="text-xs text-muted-foreground data-value">
            Sampling 256 Hz · 2 channels · v1.0
          </p>
        </div>

        <SystemHealth status={eeg.systemStatus} signalQuality={eeg.signalQuality} />
        <ConnectionPanel isConnected={eeg.isConnected} onToggle={toggleConnection} />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left: signal stream + assistive controls */}
          <div className="lg:col-span-2 space-y-5">
            <section className="panel-elevated" aria-label="EEG signal monitoring">
              <div className="panel-header">
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                  <span className="panel-title">EEG Signal Stream</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`status-dot ${
                      eeg.isConnected ? "bg-destructive motion-safe:animate-pulse" : "bg-muted-foreground/40"
                    }`}
                    aria-hidden
                  />
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {eeg.isConnected ? "Recording" : "Standby"}
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <EEGWaveform isConnected={eeg.isConnected} />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <StatCard
                    label="Amplitude"
                    value={eeg.signalStrength.toFixed(1)}
                    unit="μV"
                    icon={<Zap className="w-4 h-4" strokeWidth={1.5} />}
                  />
                  <StatCard
                    label="Noise Floor"
                    value={eeg.noiseLevel.toFixed(1)}
                    unit="μV"
                    icon={<Filter className="w-4 h-4" strokeWidth={1.5} />}
                  />
                  <StatCard
                    label="Frequency"
                    value={eeg.isConnected ? "10.4" : "0.0"}
                    unit="Hz"
                    icon={<Cpu className="w-4 h-4" strokeWidth={1.5} />}
                  />
                </div>
              </div>
            </section>

            <AssistiveControls
              highlightedIndex={eeg.highlightedIndex}
              selectedId={eeg.selectedId}
              onManualSelect={handleManualSelect}
              isConnected={eeg.isConnected}
              autoScanPaused={eeg.autoScanPaused}
              onResumeScan={eeg.resumeAutoScan}
            />
          </div>

          {/* Right: detection + devices */}
          <div className="space-y-5">
            <CommandPanel
              command={eeg.command}
              confidence={eeg.confidence}
              isConnected={eeg.isConnected}
              lastDetectedAt={lastNonIdleEvent?.timestamp}
            />
            <DeviceControl state={devices} onToggle={toggleDevice} />
          </div>
        </div>

        {/* Bottom: communication + log */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <MindToText messages={eeg.messages} current={eeg.currentMessage} />
          </div>
          <DetectionLog events={eeg.events} />
        </div>

        <footer className="border-t border-border pt-4 mt-8 flex items-center justify-between flex-wrap gap-2">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Cognitext · Brain-Computer Interface
          </p>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            © {new Date().getFullYear()} · Simulation environment
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
