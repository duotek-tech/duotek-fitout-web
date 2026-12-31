// The page of each service. The text explains the work in general terms and makes no claims about
// past projects.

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
    slug: "site-survey-preparation",
    metaTitle: "Office Site Survey and Preparation in Dubai",
    metaDescription:
      "Before a new office interior: a measured survey, laser level check, condition record and room plan for offices in Dubai and across the UAE.",
    lead: "Good interiors start with good measurements. We record the space as it is and what your team needs, so that the layout, the materials and the budget rest on facts.",
    covers: [
      { title: "Measured survey", text: "Walls, columns, windows and ceiling heights are measured and compared with the landlord's drawings." },
      { title: "Laser level check", text: "The floor is checked by laser, because glass and tall doors show every millimetre." },
      { title: "Condition record", text: "Photos and notes of the surfaces, sockets, data points and lights that are there today." },
      { title: "Room list", text: "People, teams, meetings and storage become a list of rooms with sizes and priorities." },
      { title: "Layout on site", text: "The main lines of the new layout can be marked on the floor, so that you can walk through it before you decide." },
    ],
    prepare: [
      "The lease plan and the building's guide for tenants",
      "Drawings of the space, if you have them",
      "Photos of the space as it is today",
      "The number of people now, and in two or three years",
    ],
    questions: [
      {
        question: "Why is a survey needed if we have drawings?",
        answer: "Drawings often show the plan, not the result. A few centimetres decide whether a glass wall, a cabinet or a desk row fits. Measuring first is simpler than changing an order later.",
      },
      {
        question: "Why does a level floor matter so much?",
        answer: "Glass walls and tall doors show every millimetre. If the floor is uneven, gaps appear under doors, and sound passes through them. It is better to know this before the materials are chosen.",
      },
      {
        question: "What is reinstatement?",
        answer: "Many leases ask the tenant to return the office to its original condition at the end. Read this clause before the design starts, because it can change which fixings and materials make sense.",
      },
    ],
    phase: 0,
  },
  {
    slug: "office-systems-technology",
    metaTitle: "Office Networks and Access Control in Dubai",
    metaDescription:
      "Office technology in Dubai and across the UAE: structured cabling, networks, telephony, CCTV, access control and smart control, planned with the interior.",
    lead: "Technology works best when nobody notices it. Networks, cabling, telephony, CCTV and access control are planned together with the ceiling, the light and the desks, so that everything has its place.",
    covers: [
      { title: "Structured cabling", text: "Data points, cable trays and rack space planned with the desks, screens and wireless access points." },
      { title: "Networks and racks", text: "Switches, Wi-Fi and network racks, laid out so that they stay easy to maintain." },
      { title: "Telephony", text: "IP telephony for desks, meeting rooms and the reception." },
      { title: "CCTV and access control", text: "Cameras, card readers and door hardware that suit the design instead of disturbing it." },
      { title: "Light and smart control", text: "Switches, sensors and scenes for desks, meetings and presentations." },
      { title: "One ceiling plan", text: "Lights, grilles, cameras and access points share one drawing, so that they do not get in each other's way." },
    ],
    prepare: [
      "Headcount today, and what you expect in two or three years",
      "The phones, screens and servers that you want to keep",
      "The doors that need a card reader",
      "Rooms that run day and night, such as a server room",
    ],
    questions: [
      {
        question: "Who installs the networks, CCTV and access control?",
        answer: "Duotek Group. These are ELV (extra-low voltage) systems, and the Group plans and installs them in Dubai and across the UAE. Planned together with the interior, their cables are in place before walls and ceilings close.",
        link: { label: "ELV systems of Duotek Group", href: "https://duotek.ae/elv-services/" },
      },
      {
        question: "When should the technology be planned?",
        answer: "Together with the layout. Desks, screens and doors decide where data and power are needed. Later changes often mean opening a finished ceiling or wall.",
      },
      {
        question: "Can we keep our existing equipment?",
        answer: "Often yes. A short check shows what still suits the new layout, what should move, and what is better replaced.",
      },
    ],
    phase: 2,
  },
  {
    slug: "interior-finishes-materials",
    metaTitle: "Office Finishes, Glass and Joinery in Dubai",
    metaDescription:
      "Acoustic glass, stone, oak joinery and acoustic ceilings for offices in Dubai and the UAE: what to decide, and what makes a meeting room quiet.",
    lead: "Glass, stone and timber give an office its character and its quiet. We bring materials, joinery and ceilings into one set of details.",
    covers: [
      { title: "Double-glazed acoustic glass", text: "Two panes with an air gap in slim frames, with doors and seals chosen as part of the same system." },
      { title: "Honed limestone", text: "Matt stone for reception desks and feature walls, set out so that the joints line up." },
      { title: "Rift-cut oak joinery", text: "Wall panels, shelves and cabinets with a straight, calm grain, made to measure in a workshop." },
      { title: "Acoustic ceilings", text: "Ceilings that absorb sound over desks and meeting tables, coordinated with lights and grilles." },
      { title: "Samples before orders", text: "Stone, timber, fabric and glass are approved as real samples, in the light of the actual space." },
    ],
    prepare: [
      "The rooms where conversations must stay private",
      "Brand guidelines or pictures of spaces you like",
      "The building's rules for shopfronts and corridors",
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
    slug: "coordination-handover",
    metaTitle: "Office Coordination and Handover in Dubai",
    metaDescription:
      "One schedule, one contact, a final check and a clear handover file: how a new office interior in Dubai and the UAE comes to a good end.",
    lead: "An office is finished when your team can work in it. We keep the dates, the decisions and the people together, up to the last check and the handover file.",
    covers: [
      { title: "One schedule", text: "Decisions, orders, deliveries and the technology follow one plan, with one contact for your questions." },
      { title: "Building management", text: "Access hours, deliveries and the rules of the building are clarified early, so that they do not cause delays." },
      { title: "Room-by-room check", text: "Doors, glass, joinery, lights and data points are checked in every room before the handover." },
      { title: "Open points", text: "What is not right yet goes on a list, is corrected and is checked again." },
      { title: "Handover file", text: "Drawings, material names, care instructions and warranties are handed over in one file." },
    ],
    prepare: [
      "The date when you want to move in",
      "The contact of your building management",
      "Who decides in your company, and who stands in",
      "The furniture and equipment that you bring with you",
    ],
    questions: [
      {
        question: "What often delays a new office?",
        answer: "Late decisions about made-to-order items such as glass, stone and joinery. When samples are signed off early, the rest of the schedule becomes much calmer.",
      },
      {
        question: "What should a handover file contain?",
        answer: "The final drawings, a list of materials with their colours and suppliers, care instructions, warranties, and the documents of the installed technology. It saves time with every later repair or change.",
      },
      {
        question: "Can our team move in step by step?",
        answer: "Often yes, if the rooms can be separated and the building allows it. It should be planned from the start, because it changes the order of the work.",
      },
    ],
    phase: 3,
  },
];

export const findService = (slug: string) => services.find((service) => service.slug === slug);
