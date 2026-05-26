"use client";

import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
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
      className="group fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-white shadow-[0_6px_18px_rgba(59,130,246,0.25)] transition-colors hover:bg-accent-hover"
    >
      <Sparkles className="h-4 w-4" strokeWidth={2.5} />
      <span className="text-[13px] font-semibold leading-none">
        Ask RoamIQ
      </span>
    </button>
  );
}
