// Single source for visible text. Wording comes from the Stitch desktop design.
// Do not reword without the owner's approval; approved changes are listed in README.md.

/** For search engines and shared links. New text, not from Stitch. */
export const metadata = {
  siteName: "Duotek Interiors",
  title: "Office Fit-Out in the UAE, from Shell to Workspace",
  description:
    "Office fit-out in the UAE from bare shell to finished workspace: strip-out, MEP, partitions, joinery, approvals and handover. A proposed Duotek Group division.",
  previewAlt: "Reception with a limestone desk, oak slats and a waiting area, and glass doors to the office. Concept visualisation.",
} as const;

export const header = {
  skipLink: "Skip to main content",
  brand: "DUOTEK INTERIORS",
  brandNote: "Concept · UAE",
  nav: [
    // "Transformation" in Stitch. Changed at the owner's request, see README.md.
    { label: "Office Tour", href: "#office-tour" },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "About", href: "#about" },
  ],
  cta: { label: "Request Consultation", shortLabel: "Enquire", href: "#enquiry" },
} as const;

export const hero = {
  divisionLabel: "Duotek Group · Proposed Fit-Out Division",
  conceptLabel: "Concept visualisation",
  title: "Shell-to-workspace fit-out for UAE offices.",
  /** Changed at the owner's request, see README.md. */
  intro:
    "Walk through one finished office, where coordinated MEP engineering, acoustic partitioning and bespoke joinery come together in a calm, enduring workspace.",
  sequenceCta: { label: "Explore 01–05 Sequence", href: "#office-tour" },
  enquiryCta: { label: "Request Consultation", href: "#enquiry" },
  /** Read out by screen readers only. New text, not from Stitch. */
  doorLabel: "Open the doors",
  imageAlt:
    "Contemporary Dubai office interior in warm honed limestone, natural rift-cut oak joinery, matte charcoal glass partitions, and neutral bouclé seating",
} as const;

// Taken from the Stitch draft. The owner has not confirmed these services yet.
export const services = {
  kicker: "02 · Services",
  title: "Commercial fit-out capabilities.",
  intro:
    "Coordinated delivery across base-build engineering, acoustic architecture, and bespoke joinery for UAE commercial leases.",
  /** New text. It leads to the page of a service, see services.ts. */
  more: "More about this service",
  items: [
    {
      slug: "shell-and-core-strip-out",
      kicker: "01 / Enabling",
      title: "Shell & Core Strip-Out",
      description: "Condition surveys, laser floor-leveling, demolition, and slab preparation ahead of MEP first-fix.",
    },
    {
      slug: "mep-building-services",
      kicker: "02 / Systems",
      title: "MEP & Building Services",
      description: "Chilled-water HVAC, fresh-air distribution, fire life safety, structured cabling, and lighting control.",
    },
    {
      slug: "partitions-architectural-finishes",
      kicker: "03 / Joinery",
      title: "Partitions & Architectural Finishes",
      description: "Double-glazed acoustic partitioning, honed limestone cladding, rift-cut oak millwork, and acoustic ceilings.",
    },
    {
      slug: "authority-approvals-handover",
      kicker: "04 / Turnkey",
      title: "Authority Approvals & Handover",
      description: "Landlord NOC coordination, authority sign-off, air-balancing, snagging, and complete O&M handover.",
    },
  ],
} as const;

// The walk through the office. The room names are the owner's. The descriptions of
// Reception, Cabins and Meeting room come from the Stitch gallery, the one of Senior office from its
// finished stage. The 3D model in assets/concepts/office-tour-v1 is built to match them. The title is new.
export const tour = {
  title: "Five rooms of one office.",
  /** Read out for the plus sign on the room signs of phones. */
  more: "About this room",
  cta: { label: "Discuss Fit-Out Scope", href: "#enquiry" },
  skipLink: "Skip the walk through the office",
  rooms: [
    {
      number: "01",
      name: "Reception",
      description: "Monolithic honed limestone desk paired with vertical oak timber slats and neutral bouclé seating.",
      alt: "Reception with a limestone desk, oak slats, a waiting area with a sofa and armchairs, and glass doors to the office",
    },
    {
      number: "02",
      name: "Office hall",
      // New text, not from Stitch. Approved by the owner on 26 December 2026.
      description: "Open workspace along the garden windows, with a lounge under oak baffles and glass-fronted cabins beside it.",
      alt: "Office hall with a lounge and workstations along the garden windows, and a glass meeting room at the far end",
    },
    {
      number: "03",
      name: "Cabins",
      description: "Quiet collaboration suite balancing upholstered acoustic panels with natural daylight.",
      alt: "Glass-fronted cabin with a round table, four chairs and upholstered acoustic wall panels",
    },
    {
      number: "04",
      name: "Meeting room",
      description: "Double-glazed acoustic partitions, rift-cut oak table, and honed limestone feature wall.",
      alt: "Meeting room with a long oak table, pale chairs, a screen and a limestone wall",
    },
    {
      number: "05",
      name: "Senior office",
      description:
        "Completed contemporary Dubai executive workspace in honed warm limestone, natural rift-cut oak joinery, matte charcoal framing, and neutral upholstery.",
      alt: "Senior office with an oak desk, lit oak shelves, visitor chairs and a planted window",
    },
  ],
} as const;

export const process = {
  kicker: "03 · Process Timeline",
  title: "Predictable milestones from survey to handover.",
  cta: { label: "Request Milestone Schedule", href: "#enquiry" },
  phases: [
    {
      kicker: "Phase 01",
      title: "Brief & Site Survey",
      description: "Headcount zoning, base-build MEP audit, and preliminary budget alignment.",
      alt: "Model of the bare office floor from above, with coloured areas for each room",
    },
    {
      kicker: "Phase 02",
      title: "Design & Approvals",
      description: "Material sample sign-off, IFC drawings, and landlord / authority submissions.",
      alt: "The same model with white walls, glass and furniture that show the design",
    },
    {
      kicker: "Phase 03",
      title: "Site Fit-Out & Joinery",
      description: "MEP first-fix, acoustic glazing, stone cladding, and off-site oak millwork.",
      alt: "The same model with ducts and cable trays, oak walls, glass partitions and finished floors",
    },
    {
      kicker: "Phase 04",
      title: "Testing & Handover",
      description: "Air-balancing, acoustic verification, snag resolution, and move-in readiness.",
      alt: "The finished office model with furniture, plants and pictures",
    },
  ],
} as const;

export const about = {
  kicker: "04 · About the Proposed Division",
  title: "Duotek Group commercial fit-out, structured for UAE business clients.",
  text: "This concept defines a dedicated interior fit-out division associated with Duotek Group, uniting MEP engineering, acoustic architecture, and bespoke joinery under a single accountable delivery team.",
  /** The three disciplines of the text above, as three pictures that slide together. */
  disciplines: [
    { name: "MEP engineering", alt: "Air ducts, copper pipes and a cable tray above an office" },
    { name: "Acoustic architecture", alt: "Glass partitions of the cabins and ribbed, upholstered wall panels" },
    { name: "Bespoke joinery", alt: "Oak slats and shelves" },
  ],
  facts: [
    { name: "Parent Group", value: "Duotek Group (Proposed Division)" },
    { name: "Target Region", value: "UAE Commercial Districts" },
  ],
  /** From https://duotek.ae/about/, read on 25 December 2026. This is the Group's work, not the division's. */
  group: {
    name: "Duotek Group",
    text: "Established in Dubai in 2015. The Group provides IT, ELV and software solutions for businesses and connected properties across the UAE.",
    link: { label: "Visit duotek.ae", href: "https://duotek.ae/" },
  },
} as const;

// New text, written for visitors who search for an office fit-out. It makes no promises about
// price, time or past work, because the division is new.
export const questions = {
  kicker: "05 · Questions",
  title: "Good questions before an office fit-out.",
  items: [
    {
      question: "What does an office fit-out include?",
      answer:
        "Everything that turns an empty floor into a place to work: survey and strip-out, air-conditioning, power, data and lighting, partitions, ceilings, floors, joinery and furniture, and the approvals and tests before you move in.",
      link: { label: "See the four services", href: "/#services" },
    },
    {
      question: "What is the difference between shell and core, Category A and Category B?",
      answer:
        "Shell and core is the base building with bare office floors. Category A usually adds the landlord's basic finishes, such as raised floors, ceilings and general lighting. Category B is the tenant's own fit-out: meeting rooms, cabins, joinery, branding and furniture. These terms have no fixed definition, so check what your lease includes.",
      link: { label: "Shell & core strip-out", href: "/services/shell-and-core-strip-out" },
    },
    {
      question: "Which approvals does an office fit-out need in the UAE?",
      answer:
        "Most projects start with a no-objection certificate (NOC) from the landlord. Then drawings go to the authority that is responsible for the building, which depends on the emirate and the area. Changes to sprinklers, alarms or exits also involve Civil Defence.",
      link: { label: "Approvals and handover", href: "/services/authority-approvals-handover" },
    },
    {
      question: "How long does an office fit-out take?",
      answer:
        "It depends on the area, the condition of the shell, the approvals and the joinery. Approvals and made-to-order items often set the pace, so they should start early. A realistic schedule comes after the site survey, not before it.",
      link: null,
    },
    {
      question: "What decides the cost of an office fit-out?",
      answer:
        "Mainly the floor area, the condition of the space, how much the air-conditioning and fire systems must change, the amount of glass and joinery, and the finishes. A survey and a clear brief give a better figure than a rate per square metre.",
      link: null,
    },
    {
      question: "Do the pictures on this website show finished projects?",
      answer:
        "No. The division is new. The office you walk through is a 3D model made for this website, to show the approach and the materials. It is marked as a concept visualisation.",
      link: null,
    },
  ],
} as const;

export const enquiry = {
  kicker: "06 · Project Enquiry",
  title: "Discuss your UAE office fit-out.",
  intro: "Share your target location, approximate floorplate area, and lease timeline to arrange an initial consultation.",
  fields: {
    name: { label: "Full name *", error: "Please enter your full name." },
    email: { label: "Work email *", placeholder: "name@company.ae", error: "Please enter a valid work email address." },
    company: { label: "Company / Organization" },
    area: { label: "Location & Approximate Area", placeholder: "e.g. DIFC / Business Bay · 450 sqm" },
    notes: {
      label: "Project Scope Notes",
      placeholder: "Describe current shell condition, target move-in window, or key room requirements.",
    },
  },
  submit: "Submit Project Enquiry",
  /** The form has no recipient yet, so it must never look as if it sends something. */
  note: "Concept UI form · No data is transmitted.",
  result: "Your details are complete, but nothing was sent. This form is not connected yet.",
  direct: {
    kicker: "Direct Contact",
    text: "Until this form is connected, please contact Duotek Group directly.",
    link: { label: "Duotek Group contact page", href: "https://duotek.ae/contact/" },
  },
} as const;

export const footer = {
  brand: "DUOTEK INTERIORS",
  note: "Proposed Commercial Fit-Out Division · UAE",
  concept: "All interiors on this website are concept visualisations, not completed client projects.",
  pagesTitle: "Website",
  servicesTitle: "Services",
  groupTitle: "Group",
} as const;

export const notFound = {
  kicker: "404",
  title: "This door leads nowhere.",
  text: "The page does not exist or has moved.",
  link: { label: "Back to the entrance", href: "/" },
} as const;
