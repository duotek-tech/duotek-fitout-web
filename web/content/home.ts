// Single source for visible text. Wording comes from the Stitch desktop design.
// Do not reword without the owner's approval; approved changes are listed in README.md.

export const metadata = {
  title: "Duotek Interiors — Architectural Fit-Out Concept (Dubai & UAE)",
} as const;

export const header = {
  skipLink: "Skip to main content",
  brand: "DUOTEK INTERIORS",
  brandNote: "Concept · UAE",
  nav: [
    { label: "Transformation", href: "#transformation" },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "Gallery", href: "#gallery" },
    { label: "About", href: "#about" },
  ],
  cta: { label: "Request Consultation", shortLabel: "Enquire", href: "#enquiry" },
} as const;

export const hero = {
  divisionLabel: "Duotek Group · Proposed Fit-Out Division",
  conceptLabel: "Concept visualisation",
  title: "Shell-to-workspace fit-out for Dubai & UAE offices.",
  intro:
    "One architectural room, evolved from bare concrete shell through coordinated MEP engineering and acoustic partitioning to calm, enduring workspace.",
  sequenceCta: { label: "Explore 01–04 Sequence", href: "#transformation" },
  enquiryCta: { label: "Request Consultation", href: "#enquiry" },
  imageAlt:
    "Contemporary Dubai office interior in warm honed limestone, natural rift-cut oak joinery, matte charcoal glass partitions, and neutral bouclé seating",
} as const;

export const transformation = {
  title: "Four build states of the same room.",
  cta: { label: "Discuss Fit-Out Scope", href: "#enquiry" },
  skipLink: "Skip the transformation",
  stripLabel: "Transformation stages 01 to 04",
  stages: [
    {
      kicker: "Stage 01 of 04 · Bare Shell",
      title: "01 Bare Shell",
      description:
        "Raw poured-concrete columns, exposed slab soffit, screed floor, and floor-to-ceiling curtain-wall glazing surveyed before MEP first-fix.",
      alt: "Stage 01 Bare Shell — Exposed concrete columns, slab soffit, and perimeter glazing",
      shortTitle: "01 · Bare Shell",
    },
    {
      kicker: "Stage 02 of 04 · MEP & Services",
      title: "02 Services / Fit-Out Layer",
      description:
        "Galvanized HVAC ductwork, chilled-water piping, cable trays, fire-sprinkler lines, and raised-access floor pedestals installed across the same room.",
      alt: "Stage 02 Services Layer — HVAC ductwork, cable trays, and raised floor pedestals",
      shortTitle: "02 · Services Layer",
    },
    {
      kicker: "Stage 03 of 04 · Envelope & Acoustics",
      title: "03 Partitions & Ceiling",
      description:
        "Matte charcoal acoustic glass partition framing, suspended ceiling grid with linear LED channels, and honed limestone cladding panels.",
      alt: "Stage 03 Partitions and Ceiling — Acoustic glass framing, ceiling grid, and limestone cladding",
      shortTitle: "03 · Envelope",
    },
    {
      kicker: "Stage 04 of 04 · Completed",
      title: "04 Finished Workspace",
      description:
        "Completed contemporary Dubai executive workspace in honed warm limestone, natural rift-cut oak joinery, matte charcoal framing, and neutral upholstery.",
      alt: "Stage 04 Finished Workspace — Completed contemporary Dubai office in warm limestone, oak, and charcoal",
      shortTitle: "04 · Completed",
    },
  ],
} as const;
