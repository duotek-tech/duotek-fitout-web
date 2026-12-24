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
  /** Read out by screen readers only. New text, not from Stitch. */
  doorLabel: "Open the doors",
  imageAlt:
    "Contemporary Dubai office interior in warm honed limestone, natural rift-cut oak joinery, matte charcoal glass partitions, and neutral bouclé seating",
} as const;

// Callout labels are phrases taken from the stage descriptions.
// Positions are pixels in the 1376 x 768 stage images.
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
      callouts: [
        { label: "Raw poured-concrete columns", x: 150, y: 300, side: "right" },
        { label: "Exposed slab soffit", x: 690, y: 150, side: "right" },
        { label: "Screed floor", x: 840, y: 560, side: "right" },
        { label: "Floor-to-ceiling curtain-wall glazing", x: 1052, y: 330, side: "left" },
      ],
    },
    {
      kicker: "Stage 02 of 04 · MEP & Services",
      title: "02 Services / Fit-Out Layer",
      description:
        "Galvanized HVAC ductwork, chilled-water piping, cable trays, fire-sprinkler lines, and raised-access floor pedestals installed across the same room.",
      alt: "Stage 02 Services Layer — HVAC ductwork, cable trays, and raised floor pedestals",
      shortTitle: "02 · Services Layer",
      callouts: [
        { label: "Cable trays", x: 330, y: 125, side: "right" },
        { label: "Galvanized HVAC ductwork", x: 790, y: 150, side: "left" },
        { label: "Fire-sprinkler lines", x: 1018, y: 112, side: "left" },
        { label: "Raised-access floor pedestals", x: 860, y: 560, side: "right" },
      ],
    },
    {
      kicker: "Stage 03 of 04 · Envelope & Acoustics",
      title: "03 Partitions & Ceiling",
      description:
        "Matte charcoal acoustic glass partition framing, suspended ceiling grid with linear LED channels, and honed limestone cladding panels.",
      alt: "Stage 03 Partitions and Ceiling — Acoustic glass framing, ceiling grid, and limestone cladding",
      shortTitle: "03 · Envelope",
      callouts: [
        { label: "Suspended ceiling grid", x: 640, y: 150, side: "left" },
        { label: "Linear LED channels", x: 940, y: 113, side: "right" },
        { label: "Matte charcoal acoustic glass partition framing", x: 991, y: 380, side: "left" },
      ],
    },
    {
      kicker: "Stage 04 of 04 · Completed",
      title: "04 Finished Workspace",
      description:
        "Completed contemporary Dubai executive workspace in honed warm limestone, natural rift-cut oak joinery, matte charcoal framing, and neutral upholstery.",
      alt: "Stage 04 Finished Workspace — Completed contemporary Dubai office in warm limestone, oak, and charcoal",
      shortTitle: "04 · Completed",
      callouts: [
        { label: "Honed warm limestone", x: 150, y: 290, side: "right" },
        { label: "Natural rift-cut oak joinery", x: 560, y: 232, side: "right" },
        { label: "Matte charcoal framing", x: 991, y: 330, side: "left" },
      ],
    },
  ],
} as const;
