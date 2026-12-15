"use client";

import Link from "next/link";
import { useState } from "react";

type Item = { id: string; href: string; name: string; place: string; about: string; abroad: boolean };
type Filter = "all" | "kz" | "abroad";
type Props = { items: Item[]; labels: Record<Filter, string> };

export function UniversityList({ items, labels }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = items.filter((item) => filter === "all" || item.abroad === (filter === "abroad"));

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", "kz", "abroad"] as const).map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`min-h-11 cursor-pointer rounded-full px-5 font-semibold ${
              filter === value ? "bg-ink text-white" : "bg-mist hover:text-brand"
            }`}
          >
            {labels[value]}
          </button>
        ))}
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {visible.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="block h-full rounded-2xl border border-line p-5 transition-colors hover:border-brand hover:bg-mist"
            >
              <span className="text-sm font-semibold text-brand-dark">{item.place}</span>
              <span className="mt-1 block text-lg font-bold">{item.name}</span>
              <span className="mt-2 block text-muted">{item.about}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
