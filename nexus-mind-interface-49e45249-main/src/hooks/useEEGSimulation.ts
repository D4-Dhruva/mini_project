// Centralized EEG simulation hook
// Encapsulates all mock signal generation, command detection, and auto-scanning logic.
// Designed so it can later be replaced with a real EEG hardware adapter without
// changing consumer components.
import { useEffect, useRef, useState, useCallback } from "react";
import { ASSIST_OPTIONS } from "@/components/cognitext/AssistiveControls";

export type BrainCommand = "select" | "cancel" | "activate" | "idle";
export type SystemStatus = "idle" | "connecting" | "processing" | "connected" | "error";
export type SignalQuality = "excellent" | "good" | "fair" | "poor" | "none";

export interface DetectedEvent {
  id: string;
  command: BrainCommand;
  confidence: number;
  timestamp: Date;
  optionId?: string;
}

export interface ThoughtMessage {
  id: string;
  text: string;
  time: string;
}

interface UseEEGSimulationOptions {
  autoScanIntervalMs?: number;
  detectionMinIntervalMs?: number;
  detectionMaxIntervalMs?: number;
  metricsIntervalMs?: number;
  onSelect?: (optionId: string, optionLabel: string) => void;
  onCancel?: () => void;
  onActivate?: () => void;
}

export const useEEGSimulation = ({
  autoScanIntervalMs = 2000,
  detectionMinIntervalMs = 3500,
  detectionMaxIntervalMs = 5000,
  metricsIntervalMs = 800,
  onSelect,
  onCancel,
  onActivate,
}: UseEEGSimulationOptions = {}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>("idle");
  const [signalStrength, setSignalStrength] = useState(0);
  const [noiseLevel, setNoiseLevel] = useState(0);
  const [signalQuality, setSignalQuality] = useState<SignalQuality>("none");
  const [command, setCommand] = useState<BrainCommand>("idle");
  const [confidence, setConfidence] = useState(0);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [events, setEvents] = useState<DetectedEvent[]>([]);
  const [messages, setMessages] = useState<ThoughtMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");

  const [autoScanPaused, setAutoScanPaused] = useState(false);

  const highlightedIndexRef = useRef(0);
  highlightedIndexRef.current = highlightedIndex;
  const callbacksRef = useRef({ onSelect, onCancel, onActivate });
  callbacksRef.current = { onSelect, onCancel, onActivate };

  // Compute signal quality from signal/noise ratio
  const computeQuality = (signal: number, noise: number): SignalQuality => {
    if (signal === 0) return "none";
    const snr = signal / Math.max(noise, 0.1);
    if (snr > 12) return "excellent";
    if (snr > 8) return "good";
    if (snr > 4) return "fair";
    return "poor";
  };

  // Reset metrics when disconnected
  useEffect(() => {
    if (!isConnected) {
      setSignalStrength(0);
      setNoiseLevel(0);
      setSignalQuality("none");
      setConfidence(0);
      setCommand("idle");
      setSystemStatus("idle");
      return;
    }
    setSystemStatus("connected");
  }, [isConnected]);

  // Sensor metrics tick
  useEffect(() => {
    if (!isConnected) return;
    const id = setInterval(() => {
      const sig = 40 + Math.random() * 50;
      const noise = 2 + Math.random() * 8;
      setSignalStrength(sig);
      setNoiseLevel(noise);
      setSignalQuality(computeQuality(sig, noise));
      setConfidence(75 + Math.random() * 24);
    }, metricsIntervalMs);
    return () => clearInterval(id);
  }, [isConnected, metricsIntervalMs]);

  // Auto-scan highlight cycle (paused on manual interaction)
  useEffect(() => {
    if (!isConnected || autoScanPaused) return;
    const id = setInterval(() => {
      setHighlightedIndex((i) => (i + 1) % ASSIST_OPTIONS.length);
    }, autoScanIntervalMs);
    return () => clearInterval(id);
  }, [isConnected, autoScanIntervalMs, autoScanPaused]);

  const recordEvent = useCallback(
    (cmd: BrainCommand, conf: number, optionId?: string) => {
      setEvents((prev) =>
        [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            command: cmd,
            confidence: conf,
            timestamp: new Date(),
            optionId,
          },
          ...prev,
        ].slice(0, 20)
      );
    },
    []
  );

  // Simulated brain command detection
  useEffect(() => {
    if (!isConnected) return;
    let timeoutId: ReturnType<typeof setTimeout>;

    const tick = () => {
      const roll = Math.random();
      const conf = 78 + Math.random() * 21;

      setSystemStatus("processing");

      if (roll < 0.55) {
        setCommand("select");
        const idx = highlightedIndexRef.current;
        const opt = ASSIST_OPTIONS[idx];
        setSelectedId(opt.id);
        setCurrentMessage(opt.message);
        setMessages((prev) =>
          [
            {
              id: Date.now().toString(),
              text: opt.message,
              time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
            },
            ...prev,
          ].slice(0, 8)
        );
        recordEvent("select", conf, opt.id);
        callbacksRef.current.onSelect?.(opt.id, opt.label);
      } else if (roll < 0.78) {
        setCommand("cancel");
        setSelectedId(null);
        recordEvent("cancel", conf);
        callbacksRef.current.onCancel?.();
      } else {
        setCommand("activate");
        recordEvent("activate", conf);
        callbacksRef.current.onActivate?.();
      }

      setTimeout(() => {
        setCommand("idle");
        setSystemStatus("connected");
      }, 1500);

      timeoutId = setTimeout(
        tick,
        detectionMinIntervalMs + Math.random() * (detectionMaxIntervalMs - detectionMinIntervalMs)
      );
    };

    timeoutId = setTimeout(tick, 1500);
    return () => clearTimeout(timeoutId);
  }, [isConnected, detectionMinIntervalMs, detectionMaxIntervalMs, recordEvent]);

  // 3-state click cycle per tile:
  //   1st click on a tile  → highlight (pauses auto-scan, mimics focusing on option)
  //   2nd click same tile  → select (mimics single blink)
  //   3rd click same tile  → cancel selection (mimics double blink)
  // Clicking a different tile resets the cycle to "highlight" on the new tile.
  const manualCycle = useCallback(
    (index: number) => {
      if (!isConnected) return false;
      const opt = ASSIST_OPTIONS[index];
      setAutoScanPaused(true);

      const isSameTile = highlightedIndexRef.current === index;
      const wasSelected = selectedId === opt.id;

      setHighlightedIndex(index);

      if (!isSameTile) {
        // Stage 1 — focus on tile only
        setCommand("idle");
        setSelectedId(null);
        return true;
      }

      if (!wasSelected) {
        // Stage 2 — select (single-blink equivalent)
        const conf = 95 + Math.random() * 4;
        setSelectedId(opt.id);
        setCurrentMessage(opt.message);
        setCommand("select");
        setMessages((prev) =>
          [
            {
              id: Date.now().toString(),
              text: opt.message,
              time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
            },
            ...prev,
          ].slice(0, 8)
        );
        recordEvent("select", conf, opt.id);
        callbacksRef.current.onSelect?.(opt.id, opt.label);
        setTimeout(() => setCommand("idle"), 1500);
      } else {
        // Stage 3 — cancel (double-blink equivalent)
        const conf = 92 + Math.random() * 6;
        setSelectedId(null);
        setCurrentMessage("");
        setCommand("cancel");
        recordEvent("cancel", conf, opt.id);
        callbacksRef.current.onCancel?.();
        setTimeout(() => setCommand("idle"), 1500);
      }
      return true;
    },
    [isConnected, recordEvent, selectedId]
  );

  const resumeAutoScan = useCallback(() => setAutoScanPaused(false), []);

  const connect = useCallback(() => {
    setSystemStatus("connecting");
    setTimeout(() => setIsConnected(true), 600);
  }, []);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setSelectedId(null);
    setCurrentMessage("");
    setAutoScanPaused(false);
  }, []);

  return {
    // state
    isConnected,
    systemStatus,
    signalStrength,
    noiseLevel,
    signalQuality,
    command,
    confidence,
    highlightedIndex,
    selectedId,
    events,
    messages,
    currentMessage,
    autoScanPaused,
    // actions
    connect,
    disconnect,
    manualCycle,
    resumeAutoScan,
  };
};
