"use client";

import { useRouter } from "next/navigation";

export function Sort({ value, options }: { value: string; options: { key: string; label: string; href: string }[] }) {
  const router = useRouter();
  return (
    <label>Sort <select id="sort" value={value} onChange={(e) => router.replace(options.find((o) => o.key === e.target.value)!.href, { scroll: false })}>
      {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
    </select></label>
  );
}
