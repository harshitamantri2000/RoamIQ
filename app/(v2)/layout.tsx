"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  Home,
  MessageCircle,
  Store,
  Inbox,
  MoreHorizontal,
  Search,
  Mic,
  Bell,
  X,
} from "lucide-react";

const NAV = [
  { href: "/today", label: "Home", Icon: Home },
  { href: "/chat", label: "Chat", Icon: MessageCircle },
  { href: "/outlets", label: "Outlets", Icon: Store },
  { href: "/actions", label: "Actions", Icon: Inbox },
  { href: "/more", label: "More", Icon: MoreHorizontal },
];

export default function V2Layout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas">
      <Sidebar pathname={pathname} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <MicFab />
    </div>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="flex w-[230px] shrink-0 flex-col border-r border-line bg-surface">
      <div className="flex h-14 shrink-0 items-center gap-2 px-5 border-b border-line">
        <span className="ai-gradient grid h-7 w-7 place-items-center rounded-md">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={2.5} />
        </span>
        <span className="font-semibold tracking-tight text-ink text-[16px]">
          RoamIQ
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Workspace
        </div>
        <ul className="space-y-0.5">
          {NAV.map(({ href, label, Icon }) => {
            const active =
              pathname === href ||
              (href !== "/today" && pathname.startsWith(href));
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-all ${
                    active
                      ? "bg-accent-soft text-accent-ink"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-accent" : "text-ink-subtle group-hover:text-ink-muted"
                    }`}
                    strokeWidth={2.25}
                  />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-line px-3 py-3">
        <Link
          href="/onboarding"
          className="group flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <Sparkles className="h-3.5 w-3.5 text-ink-subtle group-hover:text-accent" strokeWidth={2.25} />
          <span>Restart setup</span>
        </Link>
        <div className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2">
          <div className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-ink">
            HS
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-ink leading-tight truncate">
              Harshita Shah
            </div>
            <div className="text-[11px] text-ink-subtle truncate">
              FrankieExpress · Owner
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function TopBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submit = () => {
    const q = query.trim();
    if (!q) return;
    router.push(`/chat?q=${encodeURIComponent(q)}`);
    setQuery("");
  };

  return (
    <header className="shrink-0 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-6">
        <div className="flex flex-1 max-w-[640px] items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 shadow-[0_1px_2px_rgba(20,22,28,0.03)] transition-all focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]">
          <Search className="h-4 w-4 shrink-0 text-ink-subtle" strokeWidth={2.25} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ask anything about your outlets…"
            className="flex-1 bg-transparent text-[13.5px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded-md border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-subtle">
            ↵ to chat
          </kbd>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={2.25} />
          </button>
          <div className="text-[12.5px] text-ink-muted">
            Monday, 21 May · synced 8:42 am
          </div>
        </div>
      </div>
    </header>
  );
}

function MicFab() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        aria-label="Ask by voice"
        title="Click to ask by voice"
        className={`group fixed bottom-7 right-7 z-30 grid h-16 w-16 place-items-center rounded-full bg-accent text-white shadow-[0_12px_32px_rgba(59,130,246,0.4)] transition-all hover:bg-accent-hover hover:scale-105 hover:shadow-[0_16px_44px_rgba(59,130,246,0.5)] ${
          open ? "scale-110 ring-[6px] ring-accent/20" : ""
        }`}
      >
        <Mic className="h-[22px] w-[22px]" strokeWidth={2.5} />
        {!open && (
          <span className="pulse-dot absolute -top-1 -right-1 inline-block h-3 w-3 rounded-full bg-accent border-2 border-canvas" />
        )}
      </button>
      {open && (
        <VoiceSheet
          pathname={pathname}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

type VoiceContext = {
  contextLabel: string;
  defaultQuery: string;
  examples: string[];
};

function getVoiceContext(pathname: string): VoiceContext {
  if (pathname.startsWith("/chat")) {
    return {
      contextLabel: "In Chat",
      defaultQuery: "Show me something I haven't seen yet",
      examples: [
        "What changed since yesterday?",
        "Compare my outlets this week",
        "Which outlets are healthy?",
      ],
    };
  }
  if (pathname.startsWith("/outlets")) {
    return {
      contextLabel: "On Outlets",
      defaultQuery: "Which outlet needs me next?",
      examples: [
        "Tell me about Mumbai Andheri",
        "Compare Gujarat vs Maharashtra",
        "Where is staff attendance low?",
      ],
    };
  }
  if (pathname.startsWith("/actions")) {
    return {
      contextLabel: "In Actions",
      defaultQuery: "Walk me through my pending drafts",
      examples: [
        "What still needs to be sent?",
        "Any follow-ups due today?",
        "Read me the brief for Priya",
      ],
    };
  }
  if (pathname.startsWith("/more")) {
    return {
      contextLabel: "On More",
      defaultQuery: "Generate this week's review",
      examples: [
        "Brief me on this morning",
        "What needs my attention?",
        "Disconnect Swiggy",
      ],
    };
  }
  // Default — Today
  return {
    contextLabel: "On Today",
    defaultQuery: "Tell me more about the critical alert",
    examples: [
      "Why is Ahmedabad down?",
      "Give me 2 actions for today",
      "How is the paneer wrap performing?",
    ],
  };
}

type VoicePhase = "listening" | "transcribing" | "sending";

function VoiceSheet({
  pathname,
  onClose,
}: {
  pathname: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const context = getVoiceContext(pathname);
  const [phase, setPhase] = useState<VoicePhase>("listening");
  const [transcript, setTranscript] = useState("");
  const targetRef = useRef(context.defaultQuery);

  const sendQuery = (q: string) => {
    targetRef.current = q;
    setTranscript(q);
    setPhase("sending");
  };

  // Listening → start transcribing the default after a short delay
  useEffect(() => {
    if (phase !== "listening") return;
    const t = setTimeout(() => setPhase("transcribing"), 1800);
    return () => clearTimeout(t);
  }, [phase]);

  // Transcribing → type out the target string
  useEffect(() => {
    if (phase !== "transcribing") return;
    const target = targetRef.current;
    let i = transcript.length;
    if (i >= target.length) {
      const t = setTimeout(() => setPhase("sending"), 400);
      return () => clearTimeout(t);
    }
    const id = setInterval(() => {
      i += 1;
      setTranscript(target.slice(0, i));
      if (i >= target.length) {
        clearInterval(id);
        setTimeout(() => setPhase("sending"), 400);
      }
    }, 35);
    return () => clearInterval(id);
  }, [phase, transcript.length]);

  // Sending → route to chat
  useEffect(() => {
    if (phase !== "sending") return;
    const t = setTimeout(() => {
      router.push(`/chat?q=${encodeURIComponent(targetRef.current)}`);
      onClose();
    }, 600);
    return () => clearTimeout(t);
  }, [phase, router, onClose]);

  // Esc to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <>
      <div
        className="fixed inset-0 z-20 bg-ink/10 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div className="fixed bottom-24 right-6 z-30 w-[420px] max-w-[94vw] rounded-2xl border border-line bg-surface shadow-[0_24px_64px_rgba(20,22,28,0.18)] shimmer-in">
        <div className="flex items-center justify-between border-b border-line/70 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="ai-gradient grid h-6 w-6 place-items-center rounded-md">
              <Mic className="h-3 w-3 text-white" strokeWidth={2.5} />
            </span>
            <div>
              <div className="text-[11.5px] font-semibold leading-tight text-ink">
                {phase === "listening"
                  ? "Listening…"
                  : phase === "transcribing"
                  ? "Got it — transcribing"
                  : "Sending to RoamIQ"}
              </div>
              <div className="text-[10.5px] text-ink-subtle leading-tight">
                {context.contextLabel} · ask anything about your outlets
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-7 w-7 place-items-center rounded-md text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.25} />
          </button>
        </div>

        <div className="px-4 py-3">
          <div className="flex h-14 items-center justify-center gap-1.5">
            <Waveform active={phase !== "sending"} />
          </div>

          <div className="mt-2 min-h-[52px] rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-[14px] leading-snug text-ink">
            {transcript ? (
              <>
                <span>{transcript}</span>
                {phase === "transcribing" && (
                  <span className="ml-0.5 inline-block h-3.5 w-0.5 align-middle bg-accent animate-pulse" />
                )}
              </>
            ) : (
              <span className="text-ink-subtle italic">
                Say something — or pick one below
              </span>
            )}
          </div>

          {phase === "listening" && (
            <div className="mt-3 shimmer-in">
              <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                Try saying
              </div>
              <div className="space-y-1.5">
                {context.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => sendQuery(ex)}
                    className="group flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-left text-[12.5px] text-ink transition-all hover:border-accent/30 hover:bg-accent-softer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Mic
                        className="h-3 w-3 text-ink-subtle transition-colors group-hover:text-accent"
                        strokeWidth={2.5}
                      />
                      <span>&ldquo;{ex}&rdquo;</span>
                    </span>
                    <span className="text-[10.5px] text-ink-subtle">Send</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === "sending" && (
            <div className="mt-3 flex items-center gap-2 text-[12px] text-accent-ink shimmer-in">
              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
              <span>Opening Chat…</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line/70 px-4 py-2.5 text-[10.5px] text-ink-subtle">
          <span>
            {phase === "listening"
              ? "Tip — release pauses, click a phrase to send"
              : phase === "transcribing"
              ? "Auto-sending when done"
              : "Routing to RoamIQ Chat"}
          </span>
          <span>Esc to cancel</span>
        </div>
      </div>
    </>
  );
}

function Waveform({ active }: { active: boolean }) {
  const bars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return (
    <div className="flex h-full items-center gap-1">
      {bars.map((i) => (
        <span
          key={i}
          className={`block w-1 rounded-full bg-accent transition-all ${
            active ? "animate-[wave_1.2s_ease-in-out_infinite]" : "h-2 opacity-40"
          }`}
          style={
            active
              ? {
                  animationDelay: `${i * 90}ms`,
                  height: `${20 + (i % 5) * 8}%`,
                }
              : undefined
          }
        />
      ))}
    </div>
  );
}
