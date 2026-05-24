"use client";

import { usePathname } from "next/navigation";
import { MessageCircle, Sparkles } from "lucide-react";
import { useChatPanel } from "./chat-panel-context";

export function AskRoamIQFab() {
  const pathname = usePathname();
  const { openChat, isOpen } = useChatPanel();
  if (pathname?.startsWith("/chat")) return null;
  if (isOpen) return null;

  return (
    <button
      type="button"
      onClick={() => openChat()}
      aria-label="Ask RoamIQ"
      className="group fixed bottom-7 right-7 z-30 flex items-center gap-2.5 rounded-full bg-accent pl-4 pr-5 py-3.5 text-white shadow-[0_12px_32px_rgba(59,130,246,0.4)] transition-all hover:bg-accent-hover hover:scale-105 hover:shadow-[0_16px_44px_rgba(59,130,246,0.5)]"
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15">
        <Sparkles className="h-4 w-4" strokeWidth={2.5} />
      </span>
      <div className="text-left">
        <div className="text-[13px] font-semibold leading-tight">
          Ask RoamIQ
        </div>
        <div className="text-[10.5px] leading-tight text-white/80">
          Type or use voice
        </div>
      </div>
      <MessageCircle
        className="h-4 w-4 text-white/80 transition-transform group-hover:translate-x-0.5"
        strokeWidth={2.25}
      />
    </button>
  );
}
