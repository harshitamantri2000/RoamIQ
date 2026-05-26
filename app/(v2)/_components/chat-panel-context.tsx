"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { type ChatMode } from "./chat-flow";

export type InitialView = "thread" | "brief";

type ChatPanelContextValue = {
  isOpen: boolean;
  query: string | null;
  initialView: InitialView;
  mode: ChatMode;
  openChat: (q?: string) => void;
  openBrief: (q?: string) => void;
  setMode: (m: ChatMode) => void;
  closeChat: () => void;
};

const ChatPanelContext = createContext<ChatPanelContextValue | null>(null);

export function ChatPanelProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState<string | null>(null);
  const [initialView, setInitialView] = useState<InitialView>("thread");
  const [mode, setMode] = useState<ChatMode>("day15");

  const openChat = (q?: string) => {
    setInitialView("thread");
    setQuery(q ?? "");
  };
  const openBrief = (q?: string) => {
    setInitialView("brief");
    setQuery(q ?? "");
  };
  const closeChat = () => {
    setQuery(null);
    setInitialView("thread");
  };

  return (
    <ChatPanelContext.Provider
      value={{
        isOpen: query !== null,
        query,
        initialView,
        mode,
        openChat,
        openBrief,
        setMode,
        closeChat,
      }}
    >
      {children}
    </ChatPanelContext.Provider>
  );
}

export function useChatPanel() {
  const ctx = useContext(ChatPanelContext);
  if (!ctx)
    throw new Error("useChatPanel must be used within ChatPanelProvider");
  return ctx;
}
