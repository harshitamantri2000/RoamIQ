"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type ChatPanelContextValue = {
  isOpen: boolean;
  query: string | null;
  openChat: (q?: string) => void;
  closeChat: () => void;
};

const ChatPanelContext = createContext<ChatPanelContextValue | null>(null);

export function ChatPanelProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState<string | null>(null);
  const openChat = (q?: string) => setQuery(q ?? "");
  const closeChat = () => setQuery(null);
  return (
    <ChatPanelContext.Provider
      value={{ isOpen: query !== null, query, openChat, closeChat }}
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
