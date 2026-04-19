// Device Control - peripheral toggles
import { Switch } from "@/components/ui/switch";
import { Lightbulb, Volume2, Cog } from "lucide-react";

export interface DeviceState {
  led: boolean;
  buzzer: boolean;
  motor: boolean;
}

interface DeviceControlProps {
  state: DeviceState;
  onToggle: (key: keyof DeviceState) => void;
}

const devices = [
  { key: "led" as const, label: "LED Indicator", icon: Lightbulb },
  { key: "buzzer" as const, label: "Buzzer", icon: Volume2 },
  { key: "motor" as const, label: "Motor", icon: Cog },
];

export const DeviceControl = ({ state, onToggle }: DeviceControlProps) => (
  <div className="panel-elevated">
    <div className="panel-header">
      <span className="panel-title">Device Control</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {Object.values(state).filter(Boolean).length} / {devices.length} Active
      </span>
    </div>
    <div className="p-2">
      {devices.map((d) => {
        const Icon = d.icon;
        const on = state[d.key];
        return (
          <div
            key={d.key}
            className="flex items-center justify-between px-3 py-3 rounded-md hover:bg-muted/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-md border flex items-center justify-center ${on ? "border-primary/40 bg-primary/10" : "border-border bg-muted/30"}`}>
                <Icon
                  className={`w-4 h-4 ${on ? "text-primary" : "text-muted-foreground"}`}
                  strokeWidth={1.5}
                />
              </div>
              <div>
                <p className="text-sm font-medium">{d.label}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {on ? "Online" : "Offline"}
                </p>
              </div>
            </div>
            <Switch checked={on} onCheckedChange={() => onToggle(d.key)} />
          </div>
        );
      })}
    </div>
  </div>
);
