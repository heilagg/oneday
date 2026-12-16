import type { Certainty } from "@/lib/timeline";

const STYLE: Record<Certainty, string> = {
  confirmed: "bg-brand text-white",
  annual: "border border-line bg-mist text-ink",
  unknown: "bg-sun-soft text-ink",
};

/** Says how far a date can be trusted. */
export function CertaintyTag({ value, labels }: { value: Certainty; labels: Record<Certainty, string> }) {
  return <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${STYLE[value]}`}>{labels[value]}</span>;
}
