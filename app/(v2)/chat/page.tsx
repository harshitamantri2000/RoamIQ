"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function ChatRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[760px] px-6 py-10 text-ink-muted">
          Redirecting…
        </div>
      }
    >
      <Redirector />
    </Suspense>
  );
}

function Redirector() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const q = params.get("q");
    const target = q ? `/chat-day15?q=${encodeURIComponent(q)}` : "/chat-day15";
    router.replace(target);
  }, [params, router]);

  return (
    <div className="mx-auto w-full max-w-[760px] px-6 py-10 text-ink-muted">
      Redirecting…
    </div>
  );
}
