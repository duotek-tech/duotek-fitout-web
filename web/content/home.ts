// Single source for visible text. The first wording came from the Stitch desktop design. On
// 29 December 2026 the owner asked for final texts instead of the concept ones. Since 2 January 2027 the
// services are those of the services profile of Duotek Interiors, see README.md. Say only what is true: no invented projects, clients or numbers.

/** For search engines and shared links. */
export const metadata = {
  siteName: "Duotek Interiors",
  title: "Interior Design & Fit-Out in Dubai | Duotek Interiors",
  description:
    "Interior design, turnkey fit-out, civil works, MEP, joinery and maintenance for homes, offices and shops in Dubai and across the UAE, by Duotek Interiors.",
  /** Shorter, for shared links. */
  shared: "Interior design, fit-out, civil works, MEP, joinery and maintenance for homes, offices and shops in the UAE.",
  previewAlt: "Reception with a limestone desk, oak slats and a waiting area, and glass doors to the office",
} as const;

export const header = {
  skipLink: "Skip to main content",
  brand: "DUOTEK INTERIORS",
  brandNote: "Design · Fit-out · MEP",
  nav: [
    // "Transformation" in Stitch. Changed at the owner's request, see README.md.
    { label: "Office Tour", href: "#office-tour" },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "About", href: "#about" },
  ],
  cta: { label: "Request a Quote", shortLabel: "Enquire", href: "#enquiry" },
} as const;

export const hero = {
  divisionLabel: "Part of Duotek Group",
  title: "Interior design and fit-out in the UAE, from plan to handover.",
  intro:
    "Design, civil works, MEP, finishing and maintenance for homes, offices and shops.",
  sequenceCta: { label: "Take the tour", href: "#office-tour" },
  enquiryCta: { label: "Request a Quote", href: "#enquiry" },
  /** Read out by screen readers only. */
  doorLabel: "Open the doors",
  imageAlt:
    "Office interior in warm honed limestone, natural rift-cut oak joinery, matte charcoal glass partitions, and neutral bouclé seating",
} as const;

// Four of the seven groups of services stand in the openings of the wall, each with the picture that
// shows it best. The list after the wall has all of them, see services.ts.
export const services = {
  kicker: "02 · Services",
  title: "Seven services for one good space.",
  intro:
    "Four of them are in this wall. The full list comes right after it.",
  /** Leads to the page of a service, see services.ts. */
  more: "More about this service",
  items: [
    {
      slug: "civil-finishing",
      kicker: "01 / Build",
      title: "Civil & Finishing",
      description: "Masonry, plaster, waterproofing, gypsum walls and ceilings, then floors, tiles and paint on a level base.",
      alt: "Bare concrete room with a laser level on a tripod that marks the floor and the walls",
    },
    {
      slug: "mep-services",
      kicker: "02 / Systems",
      title: "MEP Services",
      description: "Air-conditioning and ventilation, electrical works and lighting, plumbing and sanitary fixtures.",
      alt: "Air duct, insulated pipes, a red pipe and a cable tray, one above the other",
    },
    {
      slug: "joinery-custom-furniture",
      kicker: "03 / Joinery",
      title: "Joinery & Custom Furniture",
      description: "Kitchens, wardrobes, cabinets, reception counters, doors and wall panels, made to measure.",
      alt: "Upright oak fins in front of a dark metal frame",
    },
    {
      slug: "turnkey-fit-out",
      kicker: "04 / Complete",
      title: "Turnkey Fit-Out",
      description: "The whole interior as one coordinated scope, new or renovated, from the first layout to the handover.",
      alt: "Open door with a card reader and a view into the finished office",
    },
  ],
  /** The list after the wall. */
  list: {
    title: "Everything we do.",
    intro: "For villas, apartments, offices, shops, salons, restaurants and cafés.",
  },
} as const;

// The walk through the office. The room names are the owner's. The texts say what can be seen in the 3D
// model in assets/concepts/office-tour-v1.
export const tour = {
  title: "Five rooms of one office.",
  /** Read out for the plus sign on the room signs of phones. */
  more: "About this room",
  cta: { label: "Discuss your project", href: "#enquiry" },
  skipLink: "Skip the walk through the office",
  rooms: [
    {
      number: "01",
      name: "Reception",
      description: "A honed limestone desk, oak slats and a waiting lounge. Behind it, glass doors open with an access card.",
      alt: "Reception with a limestone desk, oak slats, a waiting area with a sofa and armchairs, and glass doors to the office",
    },
    {
      number: "02",
      name: "Office hall",
      description: "Open workspace along the garden windows, with a lounge under oak baffles and glass-fronted cabins beside it.",
      alt: "Office hall with a lounge and workstations along the garden windows, and a glass meeting room at the far end",
    },
    {
      number: "03",
      name: "Cabins",
      description: "Quiet rooms for focused work and small meetings, with daylight and upholstered acoustic panels.",
      alt: "Glass-fronted cabin with a round table, four chairs and upholstered acoustic wall panels",
    },
    {
      number: "04",
      name: "Meeting room",
      description: "Double glazing keeps conversations inside. Screen, power and data are planned around the oak table.",
      alt: "Meeting room with a long oak table, pale chairs, a screen and a limestone wall",
    },
    {
      number: "05",
      name: "Senior office",
      description:
        "Made-to-measure oak shelves with built-in light, a limestone wall and space to receive two visitors.",
      alt: "Senior office with an oak desk, lit oak shelves, visitor chairs and a planted window",
    },
  ],
} as const;

export const process = {
  kicker: "03 · Process",
  title: "Four phases, from survey to handover.",
  cta: { label: "Plan your project", href: "#enquiry" },
  phases: [
    {
      kicker: "Phase 01",
      title: "Brief & Site Survey",
      description: "We measure the space, check the existing services, and agree on rooms, use and budget.",
      alt: "Model of the bare office floor from above, with coloured areas for each room",
    },
    {
      kicker: "Phase 02",
      title: "Design & Samples",
      description: "Layout, drawings and real material samples, so that you can decide before anything is ordered.",
      alt: "The same model with white walls, glass and furniture that show the design",
    },
    {
      kicker: "Phase 03",
      title: "Fit-Out & MEP",
      description: "Civil works, MEP and ceilings first, then tiles, glass, stone and paint, while the joinery is made to measure.",
      alt: "The same model with ducts and cable trays, oak walls, glass partitions and finished floors",
    },
    {
      kicker: "Phase 04",
      title: "Final Check & Handover",
      description: "Every room is checked, open points are corrected, and you receive the handover file.",
      alt: "The finished office model with furniture, plants and pictures",
    },
  ],
} as const;

export const about = {
  kicker: "04 · About Duotek Interiors",
  title: "One coordinated scope, from planning to completion.",
  text: "Duotek Interiors provides interior design, fit-out and building services for homes, offices and shops. Design, civil works, MEP, finishing and maintenance come together in one coordinated scope.",
  /** Three pictures that slide together. */
  disciplines: [
    { name: "MEP services", alt: "Air ducts, copper pipes and a cable tray above an office" },
    { name: "Glass & partitions", alt: "Glass partitions of the cabins and ribbed, upholstered wall panels" },
    { name: "Bespoke joinery", alt: "Oak slats and shelves" },
  ],
  facts: [
    { name: "Part of", value: "Duotek Group" },
    { name: "Based in", value: "Al Nahda 1, Dubai" },
    { name: "Serves", value: "Homes, offices and shops in the UAE" },
  ],
  /** From https://duotek.ae/about/, read on 29 December 2026. This is the Group's work, not that of Duotek Interiors. */
  group: {
    name: "Duotek Group",
    text: "Established in Dubai in 2015. The Group plans, installs and supports IT, ELV and software systems for businesses and connected properties across the UAE.",
    link: { label: "Visit duotek.ae", href: "https://duotek.ae/" },
  },
} as const;

// Written for visitors who search for interior design and fit-out, and for the answers of AI assistants. Every
// number names its source. Check the sources once a year.
export const questions = {
  kicker: "05 · Questions",
  title: "Good questions before you start.",
  items: [
    {
      question: "Which services does Duotek Interiors offer?",
      answer:
        "Seven groups: interior design, turnkey fit-out, civil and finishing works, MEP services (air-conditioning, electrical and plumbing), joinery and custom furniture, specialist works such as glass, aluminium and smart control, and building maintenance. Take the whole scope, or only the part that you need.",
      link: { label: "See all services", href: "/#all-services" },
    },
    {
      question: "Do you work on homes as well as offices?",
      answer:
        "Yes. The services are for villas and apartments, offices, shops and showrooms, salons and spas, restaurants and cafés. We are based in Al Nahda 1, Dubai, and work across the UAE, depending on the scope and the location.",
      link: { label: "Turnkey fit-out", href: "/services/turnkey-fit-out" },
    },
    {
      question: "How much does an office fit-out cost in Dubai?",
      answer:
        "As a guide to the market, Turner & Townsend puts the average medium-specification office project in Dubai and Abu Dhabi at AED 11,077 per square metre in 2026, about AED 1,030 per square foot. This is not our price. Yours depends on the area, the condition of the space, the technology, and the amount of glass and joinery. A survey and a clear brief give you a real figure.",
      link: { label: "Turner & Townsend cost guide 2026", href: "https://reports.turnerandtownsend.com/office-fit-out-cost-guide-2026/dubai-and-abu-dhabi" },
    },
    {
      question: "How long does a fit-out take?",
      answer:
        "It depends on the area, the condition of the space, the rules of the building and the joinery. Made-to-order items often set the pace, so they should be decided early. A realistic schedule comes after the site survey, not before it.",
      link: null,
    },
    {
      question: "What should we have ready for the first conversation?",
      answer:
        "The location, the type of space, its approximate area and the date when you want to move in or open. A floor plan and a few photos help a lot. Please also ask building management early which rules apply to your unit.",
      link: { label: "Send your details", href: "/#enquiry" },
    },
    {
      question: "Can you include IT, CCTV and access control in the same project?",
      answer:
        "Yes. Duotek Group installs structured cabling, network racks, telephony, CCTV and access control. When these are planned together with the interior, the cable routes are ready before walls and ceilings close.",
      link: { label: "ELV systems of Duotek Group", href: "https://duotek.ae/elv-services/" },
    },
    {
      question: "What is the difference between shell and core, Category A and Category B?",
      answer:
        "Shell and core is the base building with bare office floors. Category A usually adds the landlord's basic finishes, such as raised floors, ceilings and general lighting. Category B is the tenant's own interior: meeting rooms, cabins, joinery, branding and furniture. These terms have no fixed definition, so check what your lease includes.",
      link: null,
    },
    {
      question: "Do the pictures on this website show finished projects?",
      answer: "No. The office you walk through is a 3D visualisation that we made for this website. It shows how the parts of an office work together.",
      link: null,
    },
  ],
} as const;

/** The public contact details of Duotek Group, from https://duotek.ae/contact/ on 29 December 2026. */
export const contact = {
  company: "Duotek International LLC",
  phone: { label: "+971 50 504 9838", value: "+971505049838" },
  email: "sales@duotek.ae",
  street: "MAI Tower, Office 1301, Suite 13, Al Nahda 1",
  city: "Dubai",
  map: "https://www.google.com/maps?cid=6756720252528816224",
  hours: "Mon–Fri 08:30–17:30 · Sat 08:30–13:00",
} as const;

export const enquiry = {
  kicker: "06 · Project Enquiry",
  title: "Planning a new space or upgrading an existing one?",
  intro: "Tell us about your interior design, fit-out, MEP or maintenance requirements and request a quotation. The location and the approximate area are enough to start.",
  fields: {
    name: { label: "Full name *", error: "Please enter your full name." },
    email: { label: "Email *", placeholder: "name@example.com", error: "Please enter a valid email address." },
    company: { label: "Company" },
    area: { label: "Location and approximate area", placeholder: "e.g. Business Bay, 450 sqm" },
    notes: {
      label: "About the project",
      placeholder: "The services you need, the condition of the space today, and the date when you want to move in.",
    },
  },
  submit: "Send enquiry",
  sending: "Sending…",
  note: "We use your details only to answer your enquiry.",
  privacy: { label: "Privacy notice", href: "https://duotek.ae/privacy/" },
  sent: "Thank you. Your enquiry has been sent to Duotek Group.",
  failed: "Your enquiry could not be sent. Your text is still here, so please try again or",
  failedLink: "send it by email",
  subject: "Duotek Interiors enquiry",
  direct: { kicker: "Direct Contact", phone: "Phone", email: "Email", address: "Office", hours: "Hours" },
} as const;

/** Only shown when Google Analytics is set up, see lib/analytics.ts. The two choices are named as in the privacy notice. */
export const cookies = {
  title: "Cookies",
  text: "May we count your visit with Google Analytics cookies?",
  all: "Accept all cookies",
  essential: "Accept only essential",
  again: "Privacy choices",
} as const;

export const footer = {
  brand: "DUOTEK INTERIORS",
  note: "Interior design, fit-out, MEP and maintenance. Part of Duotek Group, Dubai.",
  pictures: "The interiors on this website are 3D visualisations, not photographs of completed projects.",
  pagesTitle: "Website",
  servicesTitle: "Services",
  groupTitle: "Group",
  groupLinks: [
    { label: "Duotek Group", href: "https://duotek.ae/" },
    { label: "ELV systems", href: "https://duotek.ae/elv-services/" },
    { label: "IT services", href: "https://duotek.ae/it-services/" },
    { label: "Privacy", href: "https://duotek.ae/privacy/" },
  ],
  rights: "© 2026 Duotek International LLC. All rights reserved.",
} as const;

export const notFound = {
  kicker: "404",
  title: "This door leads nowhere.",
  text: "The page does not exist or has moved.",
  link: { label: "Back to the entrance", href: "/" },
} as const;
