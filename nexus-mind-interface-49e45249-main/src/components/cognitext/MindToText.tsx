// Mind-to-Text Communication Panel
import { MessageSquare } from "lucide-react";

export interface ThoughtMessage {
  id: string;
  text: string;
  time: string;
}

interface MindToTextProps {
  messages: ThoughtMessage[];
  current: string;
}

export const MindToText = ({ messages, current }: MindToTextProps) => (
  <div className="panel-elevated">
    <div className="panel-header">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
        <span className="panel-title">Mind-to-Text Output</span>
      </div>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {messages.length} message{messages.length === 1 ? "" : "s"}
      </span>
    </div>

    <div className="p-5 space-y-4">
      <div className="rounded-md border border-border bg-muted/20 px-5 py-6 min-h-[80px] flex items-center justify-center">
        {current ? (
          <p key={current} className="text-lg md:text-xl font-medium text-foreground tracking-tight text-center">
            <span className="text-muted-foreground/60 mr-1">"</span>
            {current}
            <span className="text-muted-foreground/60 ml-1">"</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground/60">Awaiting thought signal…</p>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium px-1 mb-2">
          Recent Output
        </p>
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground/50 px-1">No messages recorded</p>
        )}
        <div className="space-y-1 max-h-44 overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m.id}
              className="flex items-start justify-between gap-3 px-3 py-2 rounded-md hover:bg-muted/40 transition-colors border border-transparent hover:border-border"
            >
              <p className="text-sm text-foreground/90">{m.text}</p>
              <span className="data-value text-[11px] text-muted-foreground whitespace-nowrap mt-0.5">
                {m.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
