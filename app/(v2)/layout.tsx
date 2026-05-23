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
        <div className="flex flex-1 max-w-[640px] items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 shadow-[0_1px_2px_rgba(20,22,28,0.03)] transition-all focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgba(120,86,255,0.08)]">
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

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ask by voice"
        title="Click to ask by voice"
        className="group fixed bottom-6 right-6 z-20 grid h-14 w-14 place-items-center rounded-full ai-gradient text-white shadow-[0_10px_28px_rgba(120,86,255,0.35)] transition-all hover:scale-105 hover:shadow-[0_12px_36px_rgba(120,86,255,0.45)]"
      >
        <Mic className="h-5 w-5" strokeWidth={2.5} />
        <span className="pulse-dot absolute -top-1 -right-1 inline-block h-2.5 w-2.5 rounded-full bg-glow" />
      </button>
      {open && <VoiceModal onClose={() => setOpen(false)} />}
    </>
  );
}

const VOICE_QUERY = "How is Ahmedabad Satellite doing right now?";

function VoiceModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"listening" | "transcribing" | "sending">(
    "listening"
  );
  const [transcript, setTranscript] = useState("");
  const targetRef = useRef(VOICE_QUERY);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("transcribing"), 1400);
    return () => clearTimeout(t1);
  }, []);

  useEffect(() => {
    if (phase !== "transcribing") return;
    const target = targetRef.current;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTranscript(target.slice(0, i));
      if (i >= target.length) {
        clearInterval(id);
        setTimeout(() => setPhase("sending"), 600);
      }
    }, 35);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "sending") return;
    const t = setTimeout(() => {
      router.push(`/chat?q=${encodeURIComponent(targetRef.current)}`);
      onClose();
    }, 700);
    return () => clearTimeout(t);
  }, [phase, router, onClose]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 backdrop-blur-sm shimmer-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-[440px] max-w-[92vw] rounded-2xl border border-line bg-surface p-6 shadow-[0_24px_64px_rgba(20,22,28,0.25)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>

        <div className="flex items-center gap-2">
          <span className="ai-gradient grid h-7 w-7 place-items-center rounded-md">
            <Mic className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
            {phase === "listening"
              ? "Listening…"
              : phase === "transcribing"
              ? "Got it — transcribing"
              : "Sending to RoamIQ"}
          </span>
        </div>

        <div className="mt-5 flex h-16 items-center justify-center gap-1.5">
          <Waveform active={phase === "listening" || phase === "transcribing"} />
        </div>

        <div className="mt-4 min-h-[64px] rounded-xl border border-line bg-surface-muted/40 px-4 py-3 text-[14.5px] leading-snug text-ink">
          {transcript ? (
            <>
              <span>{transcript}</span>
              {phase === "transcribing" && (
                <span className="ml-0.5 inline-block h-4 w-0.5 align-middle bg-accent animate-pulse" />
              )}
            </>
          ) : (
            <span className="text-ink-subtle italic">Say something…</span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-[11.5px] text-ink-subtle">
          <span>
            Tip — try &ldquo;why is refunds rising&rdquo; or &ldquo;deep dive on
            Mumbai Bandra&rdquo;
          </span>
          <span>Press Esc to cancel</span>
        </div>
      </div>
    </div>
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
