// The seven groups of services and the page of each one. The groups, the sixteen services and their
// points come from the services profile of Duotek Interiors, 2 January 2027. Ask the owner before you
// change what they offer. Other texts explain the work in general terms and make no claims about past projects.

type Link = { label: string; href: string };

export type Service = {
  slug: string;
  title: string;
  /** One line for the list on the home page. */
  summary: string;
  /** For the browser tab and search results. */
  metaTitle: string;
  metaDescription: string;
  lead: string;
  /** "id" is the address of a part: /services/mep-services#electrical */
  parts: { id: string; title: string; points: string[] }[];
  prepare: string[];
  questions: { question: string; answer: string; link?: Link }[];
  /** The model at the top builds this phase of the process, see components/model.tsx. */
  phase: number;
};

export const servicePages = {
  back: "All services",
  partsTitle: "What we do",
  prepareTitle: "Good to have ready",
  prepareText: "With these at hand, the first conversation goes much further.",
  questionsTitle: "Questions",
  next: "Next service",
  cta: { label: "Request a Quote", href: "/#enquiry" },
  closing: {
    title: "Planning a new space or upgrading an existing one?",
    text: "Talk to Duotek Interiors about your interior design, fit-out, MEP or maintenance requirements. Contact our team to discuss your project and request a quotation.",
  },
} as const;

export const services: Service[] = [
  {
    slug: "interior-design",
    title: "Interior Design",
    summary: "Concept design, space planning, 2D drawings, 3D visualisation and material selection.",
    metaTitle: "Interior Design & Space Planning in Dubai",
    metaDescription:
      "Interior design in Dubai and across the UAE: concepts, space planning, 2D drawings, 3D visualisation and materials for homes, offices, shops and salons.",
    lead: "A good space starts on paper. Your needs become a concept, a layout, drawings and 3D pictures, so that you can decide before any work begins.",
    parts: [
      {
        id: "space-planning",
        title: "Interior Design & Space Planning",
        points: [
          "Interior concept development and design direction",
          "Space planning, furniture layouts and circulation planning",
          "2D layouts, detailed drawings and design documentation",
          "3D visualisation, material and colour selection",
          "Lighting concepts, ceiling concepts and finish schedules",
          "Residential, office, retail, salon, hospitality and commercial interiors",
        ],
      },
    ],
    prepare: [
      "A floor plan or drawings, if you have them",
      "Photos of the space as it is today",
      "Pictures of spaces that you like",
      "Who uses the space, and how many people",
    ],
    questions: [
      {
        question: "Why is a survey needed if we have drawings?",
        answer: "Drawings often show the plan, not the result. A few centimetres decide whether a glass wall, a cabinet or a row of desks fits. Measuring first is simpler than changing an order later.",
      },
      {
        question: "What is a finish schedule?",
        answer: "A list of every surface in every room: the floor, the walls, the ceiling and the joinery, with material, colour and product. It keeps the order, the price and the result in line with the design.",
      },
      {
        question: "Why are light and ceiling planned so early?",
        answer: "Lights, air grilles and access panels share one ceiling. If they are drawn together with the furniture, light falls where it is needed and nothing gets in the way of something else.",
      },
    ],
    phase: 1,
  },
  {
    slug: "turnkey-fit-out",
    title: "Turnkey Fit-Out",
    summary: "Complete residential and commercial fit-out, renovation and refurbishment.",
    metaTitle: "Turnkey Fit-Out & Renovation in Dubai",
    metaDescription:
      "Turnkey interior fit-out in Dubai and across the UAE: villas, apartments, offices, shops, salons and restaurants, with kitchen and bathroom renovation.",
    lead: "One coordinated scope for the whole interior, from the first layout to the handover. For new spaces, and for spaces that need a fresh start.",
    parts: [
      {
        id: "interior-fit-out",
        title: "Turnkey Interior Fit-Out",
        points: [
          "Complete interior fit-out project coordination",
          "New fit-out, renovation, refurbishment and remodelling",
          "Partitioning, layout modifications and interior finishing",
          "Floor, wall and ceiling finishing works",
          "Custom interior solutions for villas, apartments, offices, shops, salons and other commercial spaces",
          "Snagging, finishing coordination and handover support",
        ],
      },
      {
        id: "commercial-retail",
        title: "Commercial & Retail Fit-Out",
        points: [
          "Office fit-out and refurbishment",
          "Retail shop and showroom fit-out",
          "Salon, spa and beauty centre fit-out",
          "Restaurant, café and hospitality interiors",
          "Reception areas, meeting rooms and workstations",
          "Functional layouts, finishes and MEP coordination",
        ],
      },
      {
        id: "kitchen-bathroom",
        title: "Kitchen & Bathroom Renovation",
        points: [
          "Kitchen remodelling and fit-out",
          "Cabinetry, worktops and backsplash installation",
          "Bathroom renovation and modernisation",
          "Shower enclosures, vanity units and accessories",
          "Waterproofing, tiling, sanitary and plumbing coordination",
        ],
      },
    ],
    prepare: [
      "The address, the type of space and its approximate area",
      "The rules of the building or community for interior works",
      "The date when you want to move in or open",
      "The furniture and equipment that you want to keep",
    ],
    questions: [
      {
        question: "What does turnkey mean?",
        answer: "The parts of the work are coordinated as one scope, from the layout to the last check, instead of a separate company for every trade. You have one plan and one contact for your questions.",
      },
      {
        question: "What often delays a fit-out?",
        answer: "Late decisions about made-to-order items such as glass, stone and joinery. When samples are signed off early, the rest of the schedule becomes much calmer.",
      },
      {
        question: "Can the work be done step by step?",
        answer: "Often yes, if the rooms can be separated and the building allows it. It should be planned from the start, because it changes the order of the work.",
      },
      {
        question: "What is snagging?",
        answer: "A check of every room near the end of the work. Doors, paint, tiles, lights and taps are tested, and what is not right yet goes on a list and is corrected.",
      },
    ],
    phase: 3,
  },
  {
    slug: "civil-finishing",
    title: "Civil & Finishing",
    summary: "Masonry, plastering, gypsum, ceilings, flooring, tiling and painting.",
    metaTitle: "Civil, Gypsum, Tiling & Painting in Dubai",
    metaDescription:
      "Civil and finishing works in Dubai and across the UAE: blockwork, plaster, waterproofing, gypsum partitions, false ceilings, flooring, tiling and painting.",
    lead: "Straight walls, level floors and clean edges. Everything that you see and touch later depends on the layers below it.",
    parts: [
      {
        id: "civil-masonry",
        title: "Civil & Masonry Works",
        points: [
          "Blockwork and minor masonry works",
          "Plastering, rendering and surface preparation",
          "Wall alterations and approved modification works",
          "Concrete repair and general civil works",
          "Screeding, levelling and substrate preparation",
          "Waterproofing for wet areas, roofs and other suitable applications",
        ],
      },
      {
        id: "gypsum-ceilings",
        title: "Gypsum & False Ceiling Works",
        points: [
          "Gypsum board partitions and drywall systems",
          "Plain and suspended gypsum ceilings",
          "Bulkheads, drops, coves and ceiling features",
          "Decorative gypsum details and feature walls",
          "Access panels and service openings",
          "Ceiling repairs, modifications and repainting preparation",
        ],
      },
      {
        id: "flooring-tiling",
        title: "Flooring, Tiling & Wall Finishes",
        points: [
          "Ceramic, porcelain and vitrified tile installation",
          "Natural stone and marble finishing",
          "Vinyl, SPC, laminate and other flooring systems",
          "Floor skirting and edge finishing",
          "Wall tiling and decorative wall finishes",
          "Tile replacement, grouting and regrouting",
        ],
      },
      {
        id: "painting",
        title: "Painting & Decorative Finishes",
        points: [
          "Interior and exterior painting",
          "Wall preparation, putty, sanding and priming",
          "Decorative paint effects and feature finishes",
          "Texture coatings and selected specialist finishes",
          "Repainting, touch-ups and paint maintenance",
        ],
      },
    ],
    prepare: [
      "Photos of the walls, floors and ceilings today",
      "The approximate area, or a floor plan",
      "Known problems, such as cracks, damp or loose tiles",
      "Samples or pictures of the finishes that you like",
    ],
    questions: [
      {
        question: "Can any wall be moved?",
        answer: "No. Some walls carry the building, others hide pipes and cables, and many buildings ask for an approval first. The wall and the rules are checked before the work is planned.",
      },
      {
        question: "Why does a level floor matter so much?",
        answer: "Large tiles, glass walls and tall doors show every millimetre. If the floor is uneven, tiles sound hollow and gaps appear under doors. Levelling comes before the finish.",
      },
      {
        question: "Which floor suits a busy room?",
        answer: "Porcelain tiles and SPC are hard-wearing and easy to clean. Natural stone has more character, but it is porous and needs sealing. In wet rooms, the slip rating of a tile matters as much as its look.",
      },
    ],
    phase: 0,
  },
  {
    slug: "mep-services",
    title: "MEP Services",
    summary: "HVAC and air-conditioning, electrical installation, plumbing and sanitary works.",
    metaTitle: "MEP: AC, Electrical & Plumbing in Dubai",
    metaDescription:
      "MEP services in Dubai and across the UAE: air-conditioning, ducting and ventilation, electrical works and lighting, plumbing, drainage and sanitary fixtures.",
    lead: "Cool air, good light, safe power and water that runs as it should. MEP is the part of a building that you notice only when it is missing.",
    parts: [
      {
        id: "hvac",
        title: "HVAC & Air-Conditioning Works",
        points: [
          "Air-conditioning installation and replacement",
          "Split, ducted and other suitable AC system works",
          "AC ducting, insulation and air distribution",
          "Grilles, diffusers and ventilation works",
          "AC servicing, preventive maintenance and troubleshooting",
          "Thermostat and basic control-related installation works",
        ],
      },
      {
        id: "electrical",
        title: "Electrical Works",
        points: [
          "Electrical installation and modification works",
          "Lighting installation, replacement and upgrades",
          "Power sockets, switches and isolators",
          "Distribution boards and circuit-related works",
          "Cable containment, conduits and wiring",
          "Decorative, architectural and feature lighting",
          "Electrical testing and fault rectification",
        ],
      },
      {
        id: "plumbing",
        title: "Plumbing & Sanitary Works",
        points: [
          "Water supply and drainage piping",
          "Installation and replacement of sanitary fixtures",
          "Wash basins, sinks, showers, mixers and toilets",
          "Water heaters, pumps and related connections",
          "Kitchen and bathroom plumbing",
          "Leak detection support, repairs and maintenance",
          "Drainage adjustments and plumbing modifications",
        ],
      },
    ],
    prepare: [
      "Photos of the AC units, the distribution board and the wet areas",
      "The list of rooms, and how each one is used",
      "Kitchen, laundry or office equipment that needs power or water",
      "The rules of the building for AC, power and water",
    ],
    questions: [
      {
        question: "What does MEP mean?",
        answer: "Mechanical, electrical and plumbing: air-conditioning and ventilation, power and light, water and drainage. They share walls and ceilings, so they are planned together.",
      },
      {
        question: "When should MEP be planned?",
        answer: "Together with the layout. Desks, kitchens, basins and lights decide where air, power and water are needed. Later changes often mean opening a finished ceiling or wall.",
      },
      {
        question: "How do I know that an AC needs service?",
        answer: "Common signs are weak airflow, dripping water, new noise, a smell when it starts, or a room that takes much longer to cool. Regular cleaning of filters and drains prevents many of them.",
      },
    ],
    phase: 2,
  },
  {
    slug: "joinery-custom-furniture",
    title: "Joinery & Custom Furniture",
    summary: "Kitchens, wardrobes, cabinets, counters, doors and bespoke carpentry.",
    metaTitle: "Joinery & Custom Furniture in Dubai",
    metaDescription:
      "Joinery and custom furniture in Dubai and across the UAE: kitchen cabinets, wardrobes, vanity units, reception counters, doors, shelving and wall panels.",
    lead: "Cabinets that use every centimetre, doors that close softly, counters that welcome your guests. Made to measure for the space they stand in.",
    parts: [
      {
        id: "carpentry",
        title: "Joinery, Carpentry & Custom Furniture",
        points: [
          "Custom cabinets, wardrobes and storage units",
          "Kitchen cabinets and vanity units",
          "Reception counters and office furniture",
          "Doors, frames, shelving and wall panelling",
          "Decorative woodwork and bespoke joinery",
          "Furniture installation and repair",
        ],
      },
    ],
    prepare: [
      "The size of the wall or room, and a photo",
      "What you want to store, show or hide",
      "The models of built-in appliances",
      "Pictures of wood, colours and handles that you like",
    ],
    questions: [
      {
        question: "Why is joinery measured on site?",
        answer: "Walls are seldom perfectly straight. Final sizes are taken when walls, floors and ceilings are ready, so that a cabinet fits without wide filler strips.",
      },
      {
        question: "Which board suits a kitchen or bathroom?",
        answer: "A moisture-resistant board with well-sealed edges. Water enters through edges and cut-outs first, so these details matter more than the front that you see.",
      },
      {
        question: "What is rift-cut oak?",
        answer: "Oak that is cut at an angle to its growth rings. The grain runs straight and even, which suits large, quiet surfaces such as wall panels and tall cabinets.",
      },
    ],
    phase: 2,
  },
  {
    slug: "specialist-works",
    title: "Specialist Works",
    summary: "Glass and aluminium, partitions, wall features, waterproofing and smart solutions.",
    metaTitle: "Glass, Partitions & Smart Interiors in Dubai",
    metaDescription:
      "Specialist interior works in Dubai and the UAE: glass partitions, aluminium doors and windows, feature walls, acoustic panels, smart lighting and blinds.",
    lead: "Glass, metal, sound and smart control. These details need their own knowledge, and they work best when they are planned with the rest of the interior.",
    parts: [
      {
        id: "glass-aluminium-metal",
        title: "Glass, Aluminium & Metal Works",
        points: [
          "Glass partitions and internal glazing",
          "Shower glass and mirrors",
          "Aluminium doors, windows and frames",
          "Shopfront glazing and selected façade-related works",
          "Metal supports, trims and decorative metal features",
        ],
      },
      {
        id: "doors-partitions",
        title: "Doors, Partitions & Wall Features",
        points: [
          "Internal door supply and installation",
          "Timber, glass and selected specialist partitions",
          "Decorative wall panelling and feature walls",
          "Sliding and space-saving door solutions",
          "Door hardware, handles and accessories",
        ],
      },
      {
        id: "smart-solutions",
        title: "Smart & Specialist Interior Solutions",
        points: [
          "Smart lighting and selected home automation solutions",
          "Motorised blinds and selected control systems",
          "Decorative feature lighting integration",
          "Acoustic panels and selected sound-control treatments",
          "Coordination of specialist systems with the fit-out scope",
        ],
      },
    ],
    prepare: [
      "The rooms where conversations must stay private",
      "The width and height of each opening, if you know them",
      "The rules of the building for shopfronts and windows",
      "The lights, blinds and devices that you want to control",
    ],
    questions: [
      {
        question: "How quiet is a glass meeting room?",
        answer: "It depends on the whole assembly: the glass, the air gap, the seals, the door and the space above the ceiling. Double glazing usually performs better than single glazing, but one gap under a door can undo it. Ask for the tested rating of the complete system.",
      },
      {
        question: "Do you also do waterproofing?",
        answer: "Yes, for wet areas, roofs and other suitable applications. It belongs to the civil works, because it has to be finished and tested before the tiles.",
        link: { label: "Civil & masonry works", href: "/services/civil-finishing#civil-masonry" },
      },
      {
        question: "Who installs networks, CCTV and access control?",
        answer: "Duotek Group. These are ELV (extra-low voltage) systems, and the Group plans and installs them in Dubai and across the UAE. Planned together with the interior, their cables are in place before walls and ceilings close.",
        link: { label: "ELV systems of Duotek Group", href: "https://duotek.ae/elv-services/" },
      },
    ],
    phase: 2,
  },
  {
    slug: "maintenance",
    title: "Maintenance",
    summary: "General building maintenance, repairs and preventive maintenance.",
    metaTitle: "Building Maintenance & Repair in Dubai",
    metaDescription:
      "Building maintenance and repair in Dubai and across the UAE: electrical, plumbing and AC maintenance, painting, ceilings, floors, doors and carpentry.",
    lead: "A finished space stays good when small things are looked after early. From a dripping tap to a tired ceiling, repairs and regular care in one place.",
    parts: [
      {
        id: "building-repair",
        title: "Building Maintenance & Repair",
        points: [
          "General property maintenance",
          "Electrical, plumbing and AC maintenance",
          "Painting, ceiling and flooring repairs",
          "Carpentry, door and hardware repairs",
          "Preventive maintenance and corrective works",
          "Renovation and refurbishment support",
        ],
      },
    ],
    prepare: [
      "Photos or a short video of the problem",
      "When it started, and whether it comes and goes",
      "The address, the floor and how to get access",
      "Warranties or manuals, if you have them",
    ],
    questions: [
      {
        question: "What is preventive maintenance?",
        answer: "Checks and small jobs at fixed times, before something fails: cleaning AC filters and drains, testing switches, looking for leaks, adjusting doors. Corrective work repairs what is already broken.",
      },
      {
        question: "What should I do when I find a leak?",
        answer: "Close the valve of the fixture or the main valve, keep water away from sockets, and take a photo. Then tell building management, because the cause may be outside your unit.",
      },
      {
        question: "Repair or renovate?",
        answer: "A single fault is usually a repair. If the same place fails again, or several parts of a room are worn at the same time, a renovation can be the calmer choice.",
        link: { label: "Renovation and fit-out", href: "/services/turnkey-fit-out" },
      },
    ],
    phase: 3,
  },
];

export const findService = (slug: string) => services.find((service) => service.slug === slug);
