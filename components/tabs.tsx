"use client";

import { useSearchParams } from "next/navigation";

export type Tab = { key: string; label: string; count?: number; todo?: boolean; body: React.ReactNode };

/** The sections of one problem. All of them are on the page already, so switching is instant. The address keeps the open one. */
export function Tabs({ tabs }: { tabs: Tab[] }) {
  const asked = useSearchParams().get("tab");
  const on = tabs.find((t) => t.key === asked) ?? tabs[0];
  const go = (t: Tab) => window.history.pushState(null, "", t === tabs[0] ? window.location.pathname : `?tab=${t.key}`);
  return (
    <div className="main">
      <div className="dt" role="tablist" aria-label="Sections of this problem">
        {tabs.map((t, i) => (
          <button
            key={t.key} id={`t-${t.key}`} role="tab" aria-selected={t === on} aria-controls={`p-${t.key}`} tabIndex={t === on ? 0 : -1}
            onClick={() => t !== on && go(t)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              const next = tabs[(i + step + tabs.length) % tabs.length];
              go(next);
              document.getElementById(`t-${next.key}`)?.focus();
            }}
          >
            {t.label}{Boolean(t.count) && <em>{t.count}</em>}{t.todo && <i title="Waiting for you" />}
          </button>
        ))}
      </div>
      {tabs.map((t) => <div className="sc doc" key={t.key} id={`p-${t.key}`} role="tabpanel" aria-labelledby={`t-${t.key}`} hidden={t !== on}><article>{t.body}</article></div>)}
    </div>
  );
}
