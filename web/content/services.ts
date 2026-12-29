// The page of each service. The text explains the work in general terms and makes no claims about
// past projects. The facts about approvals were checked on 29 December 2026 against the linked sources.

type Link = { label: string; href: string };

export type Service = {
  slug: string;
  /** For the browser tab and search results. */
  metaTitle: string;
  metaDescription: string;
  lead: string;
  covers: { title: string; text: string }[];
  prepare: string[];
  questions: { question: string; answer: string; link?: Link }[];
  /** A short remark under the questions. */
  remark?: string;
  /** The model at the top builds this phase of the process, see components/model.tsx. */
  phase: number;
};

export const servicePages = {
  back: "All services",
  coversTitle: "What this covers",
  prepareTitle: "Good to have ready",
  prepareText: "With these at hand, the first conversation goes much further.",
  questionsTitle: "Questions",
  next: "Next service",
  cta: { label: "Discuss your office", href: "/#enquiry" },
} as const;

export const services: Service[] = [
  {
    slug: "shell-and-core-strip-out",
    metaTitle: "Office Strip-Out and Shell & Core in Dubai",
    metaDescription:
      "What happens before an office fit-out: condition survey, strip-out, laser floor-levelling and slab preparation for offices in Dubai and across the UAE.",
    lead: "Before new walls and services go in, the space has to be measured, cleared and level. This scope takes an office from its present condition to a clean shell that is ready for MEP first-fix.",
    covers: [
      { title: "Condition survey", text: "A record of the slab, columns, façade line, risers and existing services, compared with the landlord's drawings." },
      { title: "Strip-out and demolition", text: "Old partitions, ceilings, floor finishes and unused cabling come out, and the waste leaves under the building's rules." },
      { title: "Safe isolation", text: "Power, water and fire systems are isolated together with building management before anything is removed." },
      { title: "Laser floor-levelling", text: "Levels are checked by laser and low areas are filled, so that doors, glass partitions and raised floors sit true." },
      { title: "Slab preparation", text: "Grinding, priming and moisture checks, then partition lines and floor boxes are marked on the slab." },
    ],
    prepare: [
      "The lease plan and the landlord's fit-out guide",
      "As-built drawings of the building services, if you have them",
      "Photos of the space as it is today",
      "The hours when noisy work and deliveries are allowed",
    ],
    questions: [
      {
        question: "Does every office need a strip-out?",
        answer: "No. A new shell-and-core unit may only need a survey, levelling and slab preparation. An office that was used before often needs its old partitions, ceilings and services removed first.",
      },
      {
        question: "Why does floor-levelling matter so much?",
        answer: "Glass partitions and tall doors show every millimetre. If the slab is uneven, gaps appear under doors, and sound passes through them. Correcting the floor first is simpler than adjusting everything above it.",
      },
      {
        question: "What is reinstatement?",
        answer: "Many leases ask the tenant to return the office to its original condition at the end. Read this clause before the design starts, because it can change which fixings and materials make sense.",
      },
    ],
    phase: 0,
  },
  {
    slug: "mep-building-services",
    metaTitle: "Office MEP and Air-Conditioning in Dubai",
    metaDescription:
      "Office MEP in Dubai and across the UAE: chilled-water air-conditioning, fresh air, power, fire safety, structured cabling and lighting control in one plan.",
    lead: "Air, power, data, water and fire safety decide how an office feels and whether it can open. This scope plans them together, so that ducts, trays and lights share one ceiling without clashes.",
    covers: [
      { title: "Chilled-water HVAC", text: "Fan coil units, ducts and pipes connected to the building's chilled water, with separate zones for open areas, cabins and meeting rooms." },
      { title: "Fresh-air distribution", text: "Supply and extract air sized for the number of people in each room, not only for its area." },
      { title: "Fire life safety", text: "Sprinklers, detectors, emergency lights and exit signs placed to suit the new layout, and submitted for approval." },
      { title: "Structured cabling", text: "Data points, cable trays and rack space planned with the desks, screens and wireless access points." },
      { title: "Lighting control", text: "Switching, sensors and scenes for desks, meetings and presentations." },
      { title: "Testing", text: "Electrical tests, air and water balancing, and the records needed for handover." },
    ],
    prepare: [
      "Headcount today, and what you expect in two or three years",
      "The building's cooling and electrical limits for your unit",
      "Rooms that run day and night, such as a server room",
      "Equipment that gives off heat, such as large screens and printers",
    ],
    questions: [
      {
        question: "What does MEP first-fix mean?",
        answer: "MEP stands for mechanical, electrical and plumbing. First-fix is the part that later disappears behind walls and ceilings: ducts, pipes, trays and conduits. Second-fix follows when the surfaces are finished: grilles, sockets, switches and lights.",
      },
      {
        question: "Can we keep the existing air-conditioning?",
        answer: "Sometimes. If the units have enough capacity and the new layout is close to the old one, some ducts and grilles may only need to move. A survey should answer this before the design is fixed.",
      },
      {
        question: "Who takes care of CCTV, access control and telephony?",
        answer: "Duotek Group. These are ELV (extra-low voltage) systems, and the Group plans and installs them in Dubai and across the UAE. Planned together with the fit-out, their cables are in place before walls and ceilings close.",
        link: { label: "ELV systems of Duotek Group", href: "https://duotek.ae/elv-services/" },
      },
    ],
    phase: 2,
  },
  {
    slug: "partitions-architectural-finishes",
    metaTitle: "Office Partitions and Joinery in Dubai",
    metaDescription:
      "Acoustic glass partitions, stone, oak joinery and acoustic ceilings for offices in Dubai and the UAE: what to decide, and what makes a meeting room quiet.",
    lead: "Walls, glass, stone and timber give an office its character and its quiet. This scope brings partitions, cladding, joinery and ceilings into one set of details.",
    covers: [
      { title: "Double-glazed acoustic partitions", text: "Two panes with an air gap in slim frames, with doors and seals chosen as part of the same system." },
      { title: "Honed limestone cladding", text: "Matt stone panels for reception desks and feature walls, set out so that the joints line up." },
      { title: "Rift-cut oak millwork", text: "Wall panels, shelves and cabinets with a straight, calm grain, made in a workshop while work on site goes on." },
      { title: "Acoustic ceilings", text: "Ceilings that absorb sound over desks and meeting tables, coordinated with lights, grilles and sprinklers." },
      { title: "Samples before orders", text: "Stone, timber, fabric and glass are approved as real samples, in the light of the actual space." },
    ],
    prepare: [
      "The rooms where conversations must stay private",
      "Brand guidelines or pictures of spaces you like",
      "The landlord's rules for shopfronts, corridors and fire-rated walls",
      "Who signs off the samples",
    ],
    questions: [
      {
        question: "How quiet is a glass meeting room?",
        answer: "It depends on the whole assembly: the glass, the air gap, the seals, the door and the space above the ceiling. Double glazing usually performs better than single glazing, but one gap under a door can undo it. Ask for the tested rating of the complete system.",
      },
      {
        question: "What is rift-cut oak?",
        answer: "Oak that is cut at an angle to its growth rings. The grain runs straight and even, which suits large, quiet surfaces such as wall panels and tall cabinets.",
      },
      {
        question: "Is limestone practical in an office?",
        answer: "Yes, in the right place. Honed limestone has a soft, matt surface, but it is porous. It needs sealing and a suitable cleaner, and it is better on walls and reception desks than on a pantry worktop.",
      },
    ],
    phase: 1,
  },
  {
    slug: "authority-approvals-handover",
    metaTitle: "Office Fit-Out Approvals in Dubai, UAE",
    metaDescription:
      "Landlord NOC, authority permits, Civil Defence, testing, snagging and O&M handover: how approvals for an office fit-out work in Dubai and the other emirates.",
    lead: "An office can look finished and still not be ready to open. This scope follows the paperwork and the tests, from the first landlord submission to the last handover file.",
    covers: [
      { title: "Landlord NOC coordination", text: "Drawings, method statements and contractor documents are prepared for building management, whose consent comes first." },
      { title: "Authority sign-off", text: "Drawings go to the authority that is responsible for the building, with Civil Defence involved where fire and life-safety systems change." },
      { title: "Air-balancing and tests", text: "Airflow, power, lighting and life-safety systems are tested and recorded." },
      { title: "Snagging", text: "A list of open points is walked, corrected and checked again before you move in." },
      { title: "O&M handover", text: "Operation and maintenance manuals, as-built drawings and warranties are handed over in one file." },
    ],
    prepare: [
      "The signed lease or tenancy contract",
      "Your trade licence",
      "The landlord's fit-out guide and its forms",
      "The date when you want to open",
    ],
    questions: [
      {
        question: "What is a landlord NOC?",
        answer: "A no-objection certificate: written consent from the building's owner or management. Without it, the authority application usually cannot go ahead.",
      },
      {
        question: "Which authority approves an office fit-out in Dubai?",
        answer: "It depends on where the building stands. Many mainland buildings come under Dubai Municipality, and several free zones and ports have bodies of their own. In the areas of the Dubai Development Authority, the contractor applies for the fit-out permit with a NOC from the building's owner and approved drawings. Building management can tell you which authority applies.",
        link: { label: "Fit-out permit of the Dubai Development Authority", href: "https://dda.gov.ae/en/planning-development/construction/permits-nocs/fit-out-permit" },
      },
      {
        question: "How long does a fit-out permit take, and what does it cost?",
        answer: "It depends on the authority. The Dubai Development Authority, for example, states two working days for a fit-out permit, a fee of AED 0.90 per square foot (at least AED 200, at most AED 10,000) and a validity of six months. The landlord's NOC and the approved drawings must be ready before that.",
        link: { label: "Fees and documents of the Dubai Development Authority", href: "https://dda.gov.ae/en/planning-development/construction/permits-nocs/fit-out-permit" },
      },
      {
        question: "Is Civil Defence always involved?",
        answer: "Not in every small change. It matters when the work touches fire and life safety, such as sprinklers, alarms or exits. In areas of the Dubai Development Authority, the completion certificate of Dubai Civil Defence is required before the fit-out completion certificate.",
      },
      {
        question: "What about Abu Dhabi, Sharjah and the other emirates?",
        answer: "Each emirate has its own municipality and its own steps, and free zones may add theirs. The principle stays the same: the landlord's consent first, then the authority, then inspection and completion.",
      },
    ],
    remark: "Rules change. Please check the current requirements with building management and the authority before you apply. Last checked on 29 December 2026.",
    phase: 3,
  },
];

export const findService = (slug: string) => services.find((service) => service.slug === slug);
