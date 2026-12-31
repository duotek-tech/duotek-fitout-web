// Single source for visible text. The first wording came from the Stitch desktop design. On
// 29 December 2026 the owner asked for final texts instead of the concept ones, and on 31 December for the
// softer wording of today, see README.md. Say only what is true: no invented projects, clients or numbers.

/** For search engines and shared links. */
export const metadata = {
  siteName: "Duotek Interiors",
  title: "Office Interiors in Dubai, UAE | Duotek Interiors",
  description:
    "Office interiors in Dubai and across the UAE: site survey, finishes, joinery and handover, planned with networks, CCTV and access control by Duotek Group.",
  previewAlt: "Reception with a limestone desk, oak slats and a waiting area, and glass doors to the office",
} as const;

export const header = {
  skipLink: "Skip to main content",
  brand: "DUOTEK INTERIORS",
  brandNote: "Office interiors · UAE",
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
  divisionLabel: "Part of Duotek Group",
  title: "Office interiors in the UAE, from empty floor to workspace.",
  intro:
    "Space, materials, joinery and technology, planned by one team.",
  sequenceCta: { label: "Take the tour", href: "#office-tour" },
  enquiryCta: { label: "Request Consultation", href: "#enquiry" },
  /** Read out by screen readers only. */
  doorLabel: "Open the doors",
  imageAlt:
    "Office interior in warm honed limestone, natural rift-cut oak joinery, matte charcoal glass partitions, and neutral bouclé seating",
} as const;

// The four openings come from the Stitch draft, the names of the services from the owner.
export const services = {
  kicker: "02 · Services",
  title: "Four services for one good office.",
  intro:
    "One plan for the whole office, or only for the part that yours is missing.",
  /** Leads to the page of a service, see services.ts. */
  more: "More about this service",
  items: [
    {
      slug: "site-survey-preparation",
      kicker: "01 / Survey",
      title: "Site Survey & Preparation",
      description: "We measure the space, check its levels by laser and record what is there, so that every later decision starts from facts.",
      alt: "Bare concrete room with a laser level on a tripod that marks the floor and the walls",
    },
    {
      slug: "office-systems-technology",
      kicker: "02 / Systems",
      title: "Office Systems & Technology",
      description: "Networks, cabling, telephony, CCTV and access control, planned together with air, light and power in one ceiling.",
      alt: "Air duct, insulated pipes, a red pipe and a cable tray, one above the other",
    },
    {
      slug: "interior-finishes-materials",
      kicker: "03 / Materials",
      title: "Interior Finishes & Materials",
      description: "Acoustic glass, stone and timber surfaces, made-to-measure joinery, and ceilings that keep rooms quiet.",
      alt: "Upright oak fins in front of a dark metal frame",
    },
    {
      slug: "coordination-handover",
      kicker: "04 / Handover",
      title: "Coordination & Handover",
      description: "One schedule, one contact, a final check of every room and one complete handover file, so that you can move in.",
      alt: "Open door with a card reader and a view into the finished office",
    },
  ],
} as const;

// The walk through the office. The room names are the owner's. The texts say what can be seen in the 3D
// model in assets/concepts/office-tour-v1.
export const tour = {
  title: "Five rooms of one office.",
  /** Read out for the plus sign on the room signs of phones. */
  more: "About this room",
  cta: { label: "Discuss your office", href: "#enquiry" },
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
      description: "We measure the space, check the existing services, and agree on people, rooms and budget.",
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
      title: "Interiors & Joinery",
      description: "Cables and ceilings first, then glass, stone and timber, while the joinery is made in the workshop.",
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
  title: "One group for the office and the technology inside it.",
  text: "Duotek Interiors is the office interiors brand of Duotek Group. One team plans space, materials and joinery, together with the Group's networks, CCTV and access control.",
  /** Three pictures that slide together. */
  disciplines: [
    { name: "Office systems", alt: "Air ducts, copper pipes and a cable tray above an office" },
    { name: "Quiet rooms", alt: "Glass partitions of the cabins and ribbed, upholstered wall panels" },
    { name: "Bespoke joinery", alt: "Oak slats and shelves" },
  ],
  facts: [
    { name: "Part of", value: "Duotek Group" },
    { name: "Based in", value: "Al Nahda 1, Dubai" },
    { name: "Serves", value: "Offices across the UAE" },
  ],
  /** From https://duotek.ae/about/, read on 29 December 2026. This is the Group's work, not that of Duotek Interiors. */
  group: {
    name: "Duotek Group",
    text: "Established in Dubai in 2015. The Group plans, installs and supports IT, ELV and software systems for businesses and connected properties across the UAE.",
    link: { label: "Visit duotek.ae", href: "https://duotek.ae/" },
  },
} as const;

// Written for visitors who search for office interiors, and for the answers of AI assistants. Every
// number names its source. Check the sources once a year.
export const questions = {
  kicker: "05 · Questions",
  title: "Good questions before a new office.",
  items: [
    {
      question: "What belongs to an office interior?",
      answer:
        "Everything that turns an empty floor into a place to work: the layout, glass, ceilings, floors and joinery, light and sound, furniture, and the technology behind it, such as networks, screens and access control.",
      link: { label: "See the four services", href: "/#services" },
    },
    {
      question: "How much does an office interior cost in Dubai?",
      answer:
        "As a guide to the market, Turner & Townsend puts the average medium-specification office project in Dubai and Abu Dhabi at AED 11,077 per square metre in 2026, about AED 1,030 per square foot. This is not our price. Yours depends on the area, the condition of the space, the technology, and the amount of glass and joinery. A survey and a clear brief give you a real figure.",
      link: { label: "Turner & Townsend cost guide 2026", href: "https://reports.turnerandtownsend.com/office-fit-out-cost-guide-2026/dubai-and-abu-dhabi" },
    },
    {
      question: "How long does a new office interior take?",
      answer:
        "It depends on the area, the condition of the space, the rules of the building and the joinery. Made-to-order items often set the pace, so they should be decided early. A realistic schedule comes after the site survey, not before it.",
      link: null,
    },
    {
      question: "What should we have ready for the first conversation?",
      answer:
        "The location, the approximate area, the number of people and the date when you want to move in. A floor plan and a few photos of the space help a lot. Please also ask building management early which rules apply to your unit.",
      link: { label: "Site survey and preparation", href: "/services/site-survey-preparation" },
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
      question: "Where do you work?",
      answer: "We are based in Al Nahda 1, Dubai, and serve offices across the UAE, depending on the scope and the location.",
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
  title: "Tell us about your office.",
  intro: "Share the location, the approximate area and your lease dates. That is enough for a first conversation.",
  fields: {
    name: { label: "Full name *", error: "Please enter your full name." },
    email: { label: "Work email *", placeholder: "name@company.ae", error: "Please enter a valid work email address." },
    company: { label: "Company" },
    area: { label: "Location and approximate area", placeholder: "e.g. Business Bay, 450 sqm" },
    notes: {
      label: "About the project",
      placeholder: "The condition of the space today, the date you want to move in, and the rooms you need.",
    },
  },
  submit: "Send enquiry",
  sending: "Sending…",
  note: "We use your details only to answer your enquiry.",
  privacy: { label: "Privacy notice", href: "https://duotek.ae/privacy/" },
  sent: "Thank you. Your enquiry has been sent to Duotek Group.",
  failed: "Your enquiry could not be sent. Your text is still here, so please try again or",
  failedLink: "send it by email",
  subject: "Office interiors enquiry",
  direct: { kicker: "Direct Contact", phone: "Phone", email: "Email", address: "Office", hours: "Hours" },
} as const;

export const footer = {
  brand: "DUOTEK INTERIORS",
  note: "Office interiors by Duotek Group, Dubai.",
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
