"use client";

import { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { AskRoamIQFab } from "./_components/chat-host";

export default function V2Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-canvas">
      <TopBar />
      <main className="flex-1 overflow-y-auto">{children}</main>
      <AskRoamIQFab />
    </div>
  );
}

function TopBar() {
  return (
    <header className="shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center justify-between px-10">
        <div className="flex items-center gap-2">
          <span className="ai-gradient grid h-7 w-7 place-items-center rounded-md">
            <Sparkles className="h-4 w-4 text-white" strokeWidth={2.5} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            RoamIQ
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-[12px] text-ink-muted tabular">
            Monday, 21 May · synced 8:42 am
          </div>
          <div className="flex items-center gap-2">
            <div className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-ink">
              HS
            </div>
            <div className="hidden sm:block min-w-0">
              <div className="text-[12.5px] font-semibold text-ink leading-tight truncate">
                Harshita Shah
              </div>
              <div className="text-[10.5px] text-ink-subtle leading-tight truncate">
                FrankieExpress
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
