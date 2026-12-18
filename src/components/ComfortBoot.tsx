"use client";

import { BOOT } from "@/lib/comfort";

/** Adds the reading settings to <html> while the browser reads the page. React never runs this script again. */
export function ComfortBoot() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: BOOT }}
    />
  );
}
