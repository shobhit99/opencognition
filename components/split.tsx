"use client";

import { useState } from "react";

/** Problem and team side by side. On a phone, one at a time. */
export function Split({ doc, panel }: { doc: React.ReactNode; panel: React.ReactNode }) {
  const [team, setTeam] = useState(false);
  return (
    <div className={`view ${team ? "showses" : ""}`}>
      <div className="mt" role="group" aria-label="View">
        <button aria-pressed={!team} onClick={() => setTeam(false)}>Problem</button>
        <button aria-pressed={team} onClick={() => setTeam(true)}>Solve it</button>
      </div>
      <div className="split">{doc}{panel}</div>
    </div>
  );
}
