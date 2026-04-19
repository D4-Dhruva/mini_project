// Assistive Control Interface - communication grid with auto-scanning + EEG selection
// Fully keyboard accessible: arrow-key navigation, Enter/Space to select.
import { useEffect, useRef } from "react";
import { Utensils, LifeBuoy, GlassWater, Bath, Tv, Bell, BedDouble, Accessibility } from "lucide-react";

export interface AssistOption {
  id: string;
  label: string;
  message: string;
  icon: typeof Utensils;
}

export const ASSIST_OPTIONS: AssistOption[] = [
  { id: "food", label: "Food", message: "I am hungry, please bring food.", icon: Utensils },
  { id: "help", label: "Help", message: "Help me, I need assistance.", icon: LifeBuoy },
  { id: "water", label: "Water", message: "I need water.", icon: GlassWater },
  { id: "washroom", label: "Washroom", message: "I need to use the washroom.", icon: Bath },
  { id: "television", label: "Television", message: "Please turn on the television.", icon: Tv },
  { id: "emergency", label: "Emergency", message: "Emergency! Please come immediately.", icon: Bell },
  { id: "bed", label: "Adjust Bed", message: "Please adjust my bed position.", icon: BedDouble },
  { id: "wheelchair", label: "Wheelchair", message: "I need my wheelchair.", icon: Accessibility },
];

interface AssistiveControlsProps {
  highlightedIndex: number;
  selectedId: string | null;
  onManualSelect: (index: number) => void;
  isConnected: boolean;
  autoScanPaused?: boolean;
  onResumeScan?: () => void;
}

export const AssistiveControls = ({
  highlightedIndex,
  selectedId,
  onManualSelect,
  isConnected,
  autoScanPaused = false,
  onResumeScan,
}: AssistiveControlsProps) => {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keyboard navigation with arrow keys
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (index + 1) % ASSIST_OPTIONS.length;
      buttonRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (index - 1 + ASSIST_OPTIONS.length) % ASSIST_OPTIONS.length;
      buttonRefs.current[prev]?.focus();
    }
  };

  return (
    <section
      className="panel-elevated"
      aria-label="Assistive communication controls"
    >
      <div className="panel-header">
        <span className="panel-title">Assistive Controls</span>
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {!isConnected
              ? "Standby"
              : autoScanPaused
              ? "Manual mode"
              : "Auto-scan • 2s"}
          </span>
          {isConnected && autoScanPaused && onResumeScan && (
            <button
              type="button"
              onClick={onResumeScan}
              className="text-[10px] uppercase tracking-wider text-primary hover:text-primary/80 underline-offset-2 hover:underline transition-colors"
            >
              Resume scan
            </button>
          )}
        </div>
      </div>

      <p className="px-5 pt-3 text-[11px] text-muted-foreground">
        Tap a tile: <span className="text-foreground/80">1st</span> focus ·{" "}
        <span className="text-primary">2nd</span> select ·{" "}
        <span className="text-destructive">3rd</span> cancel
      </p>

      <div
        className="px-5 pb-5 pt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3"
        role="grid"
      >
        {ASSIST_OPTIONS.map((opt, i) => {
          const Icon = opt.icon;
          const isHighlighted = isConnected && i === highlightedIndex;
          const isSelected = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              ref={(el) => (buttonRefs.current[i] = el)}
              onClick={() => onManualSelect(i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              role="gridcell"
              aria-label={`Select ${opt.label}. ${opt.message}`}
              aria-pressed={isSelected}
              aria-current={isHighlighted ? "true" : undefined}
              disabled={!isConnected}
              className={`
                relative group rounded-md p-4 flex flex-col items-center gap-2 min-h-[100px]
                transition-all duration-200 border bg-muted/30
                focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background
                ${isHighlighted ? "border-primary bg-primary/5 motion-safe:animate-scan-sweep" : "border-border"}
                ${isSelected ? "border-accent bg-accent/10" : ""}
                hover:border-primary/60 hover:bg-muted/50
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:bg-muted/30
              `}
            >
              {isHighlighted && (
                <span
                  aria-hidden
                  className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary rounded-l-md"
                />
              )}
              <Icon
                className={`w-7 h-7 transition-colors ${
                  isSelected ? "text-accent" : isHighlighted ? "text-primary" : "text-foreground/60"
                }`}
                strokeWidth={1.5}
                aria-hidden
              />
              <span
                className={`text-sm font-medium tracking-tight ${
                  isSelected ? "text-accent" : isHighlighted ? "text-primary" : "text-foreground/80"
                }`}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
