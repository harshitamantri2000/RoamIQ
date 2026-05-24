"use client";

import { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { AskRoamIQFab } from "./_components/chat-host";
import {
  ChatPanelProvider,
  useChatPanel,
} from "./_components/chat-panel-context";
import ChatExperience from "./_components/ChatExperience";

export default function V2Layout({ children }: { children: ReactNode }) {
  return (
    <ChatPanelProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-canvas">
        <TopBar />
        <LayoutBody>{children}</LayoutBody>
        <AskRoamIQFab />
      </div>
    </ChatPanelProvider>
  );
}

function LayoutBody({ children }: { children: ReactNode }) {
  const { isOpen, query, closeChat } = useChatPanel();
  return (
    <>
      <main
        className={`flex-1 overflow-y-auto transition-[margin-right] duration-300 ease-out ${
          isOpen ? "mr-[540px]" : ""
        }`}
      >
        {children}
      </main>
      <aside
        className={`fixed right-0 top-14 bottom-0 z-30 flex w-[540px] flex-col border-l border-line bg-canvas shadow-[-8px_0_28px_rgba(15,23,42,0.06)] transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {isOpen && (
          <ChatExperience
            key={query ?? ""}
            mode="day15"
            initialQuery={query ?? ""}
            onClose={closeChat}
          />
        )}
      </aside>
    </>
  );
}

function TopBar() {
  return (
    <header className="shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center justify-between px-10">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface">
            <Sparkles className="h-4 w-4 text-accent" strokeWidth={2.5} />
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
