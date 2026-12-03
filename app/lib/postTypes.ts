// ---- Post taxonomy: single source of truth ----
// Three content forms that span the table. Each maps to one of the sketchbook
// stamp tones, so badges, stamps, and tape stay in sync. Stored values are
// singular; filters show plurals.

export const POST_TYPES = ["musing", "journey", "note"] as const;
export type PostType = (typeof POST_TYPES)[number];

export type PostTypeTone = "orange" | "purple" | "rust" | "ink";

export const POST_TYPE_META: Record<
  PostType,
  {
    label: string; // singular, for stamps & card badges
    plural: string; // for filter chips
    tone: PostTypeTone; // sketchbook tone (drives stamp/tape color)
    badge: string; // tailwind classes for the card badge pill
    blurb: string; // one-line description (dashboard hint / tooltips)
  }
> = {
  musing: {
    label: "musing",
    plural: "musings",
    tone: "purple",
    badge: "bg-accent-purple/15 text-accent-purple",
    blurb: "reflective, opinion & whimsical writing",
  },
  journey: {
    label: "journey",
    plural: "journeys",
    tone: "orange",
    badge: "bg-accent-orange/15 text-accent-orange",
    blurb: "building & figuring things out — projects, deep-dives, logs",
  },
  note: {
    label: "note",
    plural: "notes",
    tone: "ink",
    badge: "bg-ink/10 text-ink-soft",
    blurb: "short updates, fragments & ephemera",
  },
};

// Filter list for the homepage feed: "everything" + one chip per type (plural).
export const POST_TYPE_FILTERS: { key: "all" | PostType; label: string }[] = [
  { key: "all", label: "everything" },
  ...POST_TYPES.map((t) => ({ key: t, label: POST_TYPE_META[t].plural })),
];

// text-color helper for compact lists (e.g. dashboard shelf).
export const TONE_TEXT: Record<PostTypeTone, string> = {
  orange: "text-accent-orange",
  rust: "text-accent-rust",
  purple: "text-accent-purple",
  ink: "text-ink-soft",
};
