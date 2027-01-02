export type StaffRole =
  | "super_admin"
  | "admin"
  | "sales_manager"
  | "sales_executive"
  | "telecaller"
  | "accounts"
  | "viewer";

export type PlotStatus = "available" | "hold" | "booked" | "sold";
export type PlotCategory = "residential" | "corner" | "commercial" | "park_facing";

export type LeadStage =
  | "new"
  | "contacted"
  | "qualified"
  | "site_visit_scheduled"
  | "visited"
  | "negotiation"
  | "booked"
  | "lost";

export type CrmSyncStatus = "pending" | "synced" | "failed" | "duplicate";

export interface PlatformProject {
  id: string;
  slug: string;
  code: string;
  name: string;
  tagline: string;
  locationLabel: string;
  city: string;
  state: string;
  status: "active" | "upcoming" | "completed";
  approval: string;
  totalAreaAcres: number;
  totalPlots: number;
  baseRateSqft: number;
  startingPriceLabel: string;
  roadWidthLabel: string;
  possession: string;
  heroImage: string;
  whatsappNumber: string;
  phoneNumber: string;
  email: string;
  address: string;
  highlights: string[];
  amenities: { title: string; description: string; icon: string }[];
  landmarks: {
    name: string;
    category: "Transport" | "Education" | "Healthcare" | "Lifestyle" | "Hubs";
    distance: string;
    driveTime: string;
    note: string;
  }[];
  gallery: {
    id: string;
    title: string;
    category: "Site Progress" | "Infrastructure" | "Lifestyle" | "Videos";
    type: "image" | "video";
    src: string;
    poster?: string;
    caption: string;
  }[];
  faqs: { q: string; a: string }[];
  paymentPlans: {
    id: string;
    name: string;
    description: string;
    milestones: { label: string; percent: number }[];
  }[];
}

export interface PlotRecord {
  id: string;
  projectId: string;
  plotCode: string;
  blockName: string;
  phase: string;
  category: PlotCategory;
  sizeSqft: number;
  dimensions: string;
  facing: string;
  roadWidthFt: number;
  ratePerSqft: number;
  plcPercent: number;
  devCharges: number;
  totalPrice: number;
  status: PlotStatus;
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
  notes?: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  active: boolean;
  leadCapacity: number;
  assignedProjects: string[];
  callsToday?: number;
  lastAssignedAt?: string;
}

export interface LeadActivity {
  id: string;
  type: "note" | "call" | "whatsapp" | "stage_change" | "crm_sync" | "visit" | "assignment";
  summary: string;
  actor: string;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  projectId: string;
  interestedPlotCode?: string;
  name: string;
  phone: string;
  phoneNormalized: string;
  whatsapp?: string;
  email?: string;
  city: string;
  budget: string;
  preferredPlotSize: string;
  purchaseTimeline: string;
  siteVisitPreference: string;
  preferredVisitDate?: string;
  message?: string;
  stage: LeadStage;
  source: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  landingPage?: string;
  referrer?: string;
  assignedExecutiveId?: string;
  assignedTelecallerId?: string;
  isDuplicate: boolean;
  duplicateOfLeadId?: string;
  crmSyncStatus: CrmSyncStatus;
  crmExternalId?: string;
  crmSyncedAt?: string;
  consentAccepted: boolean;
  nextFollowupAt?: string;
  activities: LeadActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface SiteVisitRecord {
  id: string;
  projectId: string;
  leadId?: string;
  visitorName: string;
  visitorPhone: string;
  preferredPlotCode?: string;
  scheduledDate: string;
  scheduledSlot: string;
  mode: "in_person" | "video_tour";
  pickupRequired: boolean;
  pickupAddress?: string;
  assignedExecutiveId?: string;
  status: "scheduled" | "completed" | "rescheduled" | "cancelled" | "no_show";
  feedback?: string;
  createdAt: string;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  projectId: string;
  plotId: string;
  plotCode: string;
  leadId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  agreedPrice: number;
  bookingAmount: number;
  paymentPlan: string;
  bookingDate: string;
  executiveId?: string;
  status: "tentative" | "confirmed" | "registered" | "cancelled";
  notes?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  plotCode: string;
  customerName: string;
  receiptNo: string;
  amount: number;
  paymentMode: "upi" | "bank_transfer" | "cheque" | "cash" | "loan";
  referenceNo?: string;
  milestone: string;
  paidAt: string;
  status: "pending" | "verified" | "bounced";
  collectedBy?: string;
  notes?: string;
}

export interface CampaignRecord {
  id: string;
  projectId: string;
  name: string;
  platform: "meta" | "google" | "youtube" | "whatsapp" | "hoarding" | "referral";
  utmCampaign: string;
  budgetSpent: number;
  startDate: string;
  endDate?: string;
  status: "active" | "paused" | "completed";
}

export interface CrmSyncLogRecord {
  id: string;
  leadId: string;
  leadName: string;
  endpoint: string;
  status: CrmSyncStatus;
  responseStatus: number;
  responseBody: string;
  attemptCount: number;
  payloadSummary: string;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export const TARGET_UP_MARKETS = [
  "Kanpur",
  "Unnao",
  "Hardoi",
  "Sitapur",
  "Barabanki",
  "Bareilly",
  "Shahjahanpur",
  "Prayagraj",
  "Varanasi",
  "Ayodhya",
  "Gorakhpur",
] as const;

export const LEAD_STAGES: { id: LeadStage; label: string; color: string }[] = [
  { id: "new", label: "New", color: "#00BFFF" },
  { id: "contacted", label: "Contacted", color: "#60a5fa" },
  { id: "qualified", label: "Qualified", color: "#818cf8" },
  { id: "site_visit_scheduled", label: "Visit Scheduled", color: "#f59e0b" },
  { id: "visited", label: "Site Visited", color: "#fb923c" },
  { id: "negotiation", label: "Negotiation", color: "#a78bfa" },
  { id: "booked", label: "Booked", color: "#22c55e" },
  { id: "lost", label: "Lost", color: "#ef4444" },
];

export const PLOT_STATUS_META: Record<
  PlotStatus,
  { label: string; fill: string; stroke: string; text: string; badge: string }
> = {
  available: {
    label: "Available",
    fill: "#dcfce7",
    stroke: "#16a34a",
    text: "#14532d",
    badge: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  },
  hold: {
    label: "On Hold",
    fill: "#fef9c3",
    stroke: "#eab308",
    text: "#713f12",
    badge: "bg-yellow-500/15 text-yellow-800 border-yellow-500/35",
  },
  booked: {
    label: "Booked",
    fill: "#e0f2fe",
    stroke: "#0284c7",
    text: "#0c4a6e",
    badge: "bg-sky-500/15 text-sky-700 border-sky-500/35",
  },
  sold: {
    label: "Sold",
    fill: "#fee2e2",
    stroke: "#dc2626",
    text: "#7f1d1d",
    badge: "bg-rose-500/15 text-rose-700 border-rose-500/30",
  },
};

export const KASMANDI_PROJECT: PlatformProject = {
  id: "kasmandi-kalan",
  slug: "kasmandi-kalan",
  code: "KK-LKO-01",
  name: "Kasmandi Kalan Enclave",
  tagline: "Premium Residential Plotted Development at Malihabad, Lucknow",
  locationLabel: "Kasmandi Kalan, Malihabad, Lucknow, UP",
  city: "Lucknow",
  state: "Uttar Pradesh",
  status: "active",
  approval: "Jila Panchayat Approved · Clear Title Deeds",
  totalAreaAcres: 18.5,
  totalPlots: 60,
  baseRateSqft: 2000,
  startingPriceLabel: "₹20.00 Lakhs*",
  roadWidthLabel: "30 & 40 ft Wide Roads",
  possession: "30–90 Days Registry & Possession",
  heroImage: "/assets/building-plots.jpg",
  whatsappNumber: "919616061166",
  phoneNumber: "+91 96160-61166",
  email: "trustondevelopers01@gmail.com",
  address: "Kasmandi Kalan, Hardoi Road–Malihabad Corridor, Lucknow — 226102, Uttar Pradesh",
  highlights: [
    "Jila Panchayat Approved layout with 100% clear, verified freehold title deeds",
    "Direct access from Lucknow–Hardoi Road (NH-731) & Outer Ring Road corridor",
    "40 ft main boulevard and 30 ft wide internal paved roads with street lighting",
    "Immediate plot demarcation, mutation support, and hassle-free registry",
    "Dedicated central landscaped park, jogging track & children’s play zone",
    "Gated entrance arch with 24×7 security, CCTV & perimeter boundary wall",
    "Bank loan assistance available through leading nationalized & private banks",
    "Future-ready underground drainage, electricity poles & water supply line",
  ],
  amenities: [
    {
      title: "Grand Gated Entrance",
      description: "Architecturally designed security gate with boom barrier and manned guard room.",
      icon: "ShieldCheck",
    },
    {
      title: "30–40 ft Wide Roads",
      description: "Interlocking/CC paved wide avenues built for smooth vehicular access and drainage.",
      icon: "Route",
    },
    {
      title: "Landscaped Central Park",
      description: "Lush green community park, orchard-inspired avenue trees & walking track.",
      icon: "Trees",
    },
    {
      title: "Power & Street Lights",
      description: "Dedicated transformer, overhead/underground conduit lines & LED street lighting.",
      icon: "Zap",
    },
    {
      title: "Drainage & Water Line",
      description: "Scientifically sloped stormwater drains and dedicated water supply network.",
      icon: "Droplets",
    },
    {
      title: "24×7 CCTV Security",
      description: "Round-the-clock perimeter boundary wall with camera monitoring at key junctions.",
      icon: "Camera",
    },
    {
      title: "Kids & Senior Zones",
      description: "Safe play lawn and shaded seating pavilions for multi-generational living.",
      icon: "Sun",
    },
    {
      title: "Commercial Convenience",
      description: "Front-facing daily-needs commercial plots right off the main approach road.",
      icon: "Store",
    },
  ],
  landmarks: [
    {
      name: "Hardoi Road (NH-731)",
      category: "Transport",
      distance: "1.8 km",
      driveTime: "4 mins",
      note: "Direct 4-lane highway approach connecting Lucknow & Hardoi",
    },
    {
      name: "Lucknow Outer Ring Road (Kisan Path)",
      category: "Transport",
      distance: "8.5 km",
      driveTime: "12 mins",
      note: "Seamless bypass to Kanpur Road, Airport, Sitapur & Sultanpur corridors",
    },
    {
      name: "Malihabad Railway Station",
      category: "Transport",
      distance: "5.2 km",
      driveTime: "10 mins",
      note: "Regional rail link connecting Lucknow Junction & northern UP",
    },
    {
      name: "Dubagga Mandi / Chowk",
      category: "Hubs",
      distance: "11.5 km",
      driveTime: "18 mins",
      note: "Major West Lucknow commercial hub & future transit node",
    },
    {
      name: "Charbagh Railway Station",
      category: "Transport",
      distance: "22 km",
      driveTime: "35 mins",
      note: "Main city rail terminal and Lucknow Metro corridor",
    },
    {
      name: "Chaudhary Charan Singh Intl. Airport",
      category: "Transport",
      distance: "26 km",
      driveTime: "38 mins",
      note: "Accessible via Outer Ring Road without core-city traffic",
    },
    {
      name: "Era Medical College & Hospital",
      category: "Healthcare",
      distance: "13 km",
      driveTime: "22 mins",
      note: "Multi-specialty tertiary hospital & emergency care",
    },
    {
      name: "CHC Malihabad",
      category: "Healthcare",
      distance: "4.6 km",
      driveTime: "9 mins",
      note: "Nearest community healthcare facility",
    },
    {
      name: "IIM Lucknow (Prabandh Nagar)",
      category: "Education",
      distance: "19 km",
      driveTime: "32 mins",
      note: "Premier national institution anchoring North-West Lucknow",
    },
    {
      name: "Reputed CBSE Schools & Colleges",
      category: "Education",
      distance: "3.2 km",
      driveTime: "7 mins",
      note: "Established schools along the Malihabad–Hardoi educational belt",
    },
    {
      name: "Lulu Mall & Ekana Corridor (via ORR)",
      category: "Lifestyle",
      distance: "29 km",
      driveTime: "42 mins",
      note: "Rapid highway access via Lucknow Outer Ring Road",
    },
    {
      name: "Malihabad Heritage Mango Belt",
      category: "Lifestyle",
      distance: "2.0 km",
      driveTime: "5 mins",
      note: "Clean air, lush orchard microclimate & tranquil suburban living",
    },
  ],
  gallery: [
    {
      id: "g-1",
      title: "Aerial Township Layout",
      category: "Site Progress",
      type: "image",
      src: "/assets/building-plots.jpg",
      caption: "Well-demarcated plotted development surrounded by lush greenery at Kasmandi Kalan.",
    },
    {
      id: "g-2",
      title: "Grand Entrance Gate",
      category: "Infrastructure",
      type: "image",
      src: "/assets/prime-estate-gate.jpg",
      caption: "Secured gated entry arch with wide approach road and landscaped shoulders.",
    },
    {
      id: "g-3",
      title: "40 ft Main Approach Road",
      category: "Infrastructure",
      type: "image",
      src: "/assets/infrastructure-road.jpg",
      caption: "Wide arterial road infrastructure built for long-term township appreciation.",
    },
    {
      id: "g-4",
      title: "Internal Residential Avenue",
      category: "Infrastructure",
      type: "image",
      src: "/assets/internal-street.jpg",
      caption: "30 ft internal paved streets with clean curb demarcation and lighting.",
    },
    {
      id: "g-5",
      title: "Green Parks & Landscaping",
      category: "Lifestyle",
      type: "image",
      src: "/assets/green-amenities.jpg",
      caption: "Dedicated green lungs inspired by Malihabad’s celebrated orchard heritage.",
    },
    {
      id: "g-6",
      title: "Prime Boulevard View",
      category: "Site Progress",
      type: "image",
      src: "/assets/gallery/prime-boulevard.jpg",
      caption: "Completed avenue stretches ready for registry and custom villa construction.",
    },
    {
      id: "g-7",
      title: "Club & Community Lounge",
      category: "Lifestyle",
      type: "image",
      src: "/assets/gallery/prime-club.jpg",
      caption: "Envisioned community gathering space for township residents.",
    },
    {
      id: "g-8",
      title: "Evening Site Ambience",
      category: "Lifestyle",
      type: "image",
      src: "/assets/night-image.jpeg",
      caption: "Lit avenues and serene suburban skyline after sunset.",
    },
    {
      id: "g-9",
      title: "Project Walkthrough Film",
      category: "Videos",
      type: "video",
      src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Video%202026-05-22%20at%2010.03.14%20PM-QaTFrXd8V3Y9wkvJT59K1CIHabjmqa.mp4",
      poster: "/assets/building-plots.jpg",
      caption: "Aerial and ground walkthrough showcasing township connectivity and development.",
    },
  ],
  faqs: [
    {
      q: "Where exactly is Kasmandi Kalan Enclave located?",
      a: "The project is situated at Kasmandi Kalan, Malihabad, Lucknow (UP), just 1.8 km from Hardoi Road (NH-731) and 8.5 km from the Lucknow Outer Ring Road.",
    },
    {
      q: "What plot sizes and pricing options are available?",
      a: "Average plots range from 1,000 to 1,500 sq ft, with select plots up to 2,400 sq ft. Base pricing starts at ₹2,000/sq ft (indicative starting price ₹20.00 Lakhs for a 1,000 sq ft plot before PLC and registry).",
    },
    {
      q: "Are the titles clear and approved?",
      a: "Yes. Every plot carries clear freehold title documentation with Jila Panchayat layout alignment and immediate demarcation. Legal verification packs are shared prior to booking.",
    },
    {
      q: "Can I visit the site before booking?",
      a: "Absolutely. You can book a complimentary in-person site visit with pickup assistance from Dubagga/Hardoi Road or request a live WhatsApp video tour through our booking page.",
    },
    {
      q: "Is bank loan or installment payment available?",
      a: "Yes. We offer both Down Payment (with rebate), 45-Day Standard, and Development-Linked milestone plans. Bank loan assistance is available through partner lenders.",
    },
    {
      q: "How do I hold a specific plot from the interactive master plan?",
      a: "Click any green 'Available' plot on the interactive master plan, review the exact price breakup, and submit a Hold/Enquiry request. Our sales advisor confirms your hold within 2 hours.",
    },
  ],
  paymentPlans: [
    {
      id: "down_payment",
      name: "30-Day Priority Registry Plan",
      description: "Fast-track registry & possession within 30 days with transparent milestone billing.",
      milestones: [
        { label: "Booking Token", percent: 10 },
        { label: "Within 15 Days (Allotment)", percent: 40 },
        { label: "At Registry (Day 30)", percent: 50 },
      ],
    },
    {
      id: "standard_60",
      name: "60-Day Standard Payment Plan",
      description: "Balanced 60-day schedule for comfortable documentation and fund arrangement.",
      milestones: [
        { label: "Booking Token", percent: 10 },
        { label: "Allotment (Day 20)", percent: 25 },
        { label: "Agreement (Day 40)", percent: 35 },
        { label: "Registry & Possession (Day 60)", percent: 30 },
      ],
    },
    {
      id: "flexi_plan",
      name: "90-Day Investor Flexi Plan",
      description: "Extended 30–90 day collection schedule ideal for outstation UP investors.",
      milestones: [
        { label: "Booking Token", percent: 10 },
        { label: "Allotment (Day 30)", percent: 25 },
        { label: "Agreement (Day 60)", percent: 35 },
        { label: "Registry & Handover (Day 90)", percent: 30 },
      ],
    },
  ],
};

export const DEFAULT_PROJECTS: PlatformProject[] = [
  KASMANDI_PROJECT,
  {
    ...KASMANDI_PROJECT,
    id: "prime-estate",
    slug: "prime-estate",
    code: "PE-LKO-02",
    name: "Prime Estate — Dubagga",
    tagline: "Flagship Residential Plots at Dubagga, Hardoi Road, Lucknow",
    locationLabel: "Dubagga, Hardoi Road, Lucknow, UP",
    totalAreaAcres: 12.0,
    totalPlots: 120,
    baseRateSqft: 2400,
    startingPriceLabel: "₹12.00 Lakhs*",
    heroImage: "/assets/prime-estate-gate2.jpg",
  },
];

// Generate 60 realistic plots across 4 blocks with exact SVG master-plan coordinates
export function buildDefaultPlots(): PlotRecord[] {
  const plots: PlotRecord[] = [];
  const now = "2026-12-28T06:30:00.000Z";

  const blocks: {
    blockName: string;
    phase: string;
    startX: number;
    startY: number;
    cols: number;
    rows: number;
    prefix: string;
    facingRow1: string;
    facingRow2: string;
    roadWidth: number;
    baseRate: number;
    sizes: { sqft: number; dim: string }[];
  }[] = [
    {
      blockName: "Block A",
      phase: "Phase I",
      startX: 90,
      startY: 110,
      cols: 5,
      rows: 3,
      prefix: "KK-A",
      facingRow1: "East",
      facingRow2: "West",
      roadWidth: 40,
      baseRate: 2000,
      sizes: [
        { sqft: 1500, dim: "30 × 50 ft" },
        { sqft: 1250, dim: "25 × 50 ft" },
        { sqft: 1200, dim: "30 × 40 ft" },
        { sqft: 1200, dim: "30 × 40 ft" },
        { sqft: 1500, dim: "30 × 50 ft" },
      ],
    },
    {
      blockName: "Block B",
      phase: "Phase I",
      startX: 590,
      startY: 110,
      cols: 5,
      rows: 3,
      prefix: "KK-B",
      facingRow1: "North-East",
      facingRow2: "North",
      roadWidth: 30,
      baseRate: 1950,
      sizes: [
        { sqft: 1500, dim: "30 × 50 ft" },
        { sqft: 1000, dim: "25 × 40 ft" },
        { sqft: 1000, dim: "25 × 40 ft" },
        { sqft: 1250, dim: "25 × 50 ft" },
        { sqft: 1500, dim: "30 × 50 ft" },
      ],
    },
    {
      blockName: "Block C",
      phase: "Phase II",
      startX: 90,
      startY: 430,
      cols: 5,
      rows: 3,
      prefix: "KK-C",
      facingRow1: "North",
      facingRow2: "East",
      roadWidth: 30,
      baseRate: 1800,
      sizes: [
        { sqft: 1250, dim: "25 × 50 ft" },
        { sqft: 1000, dim: "25 × 40 ft" },
        { sqft: 1000, dim: "25 × 40 ft" },
        { sqft: 1200, dim: "30 × 40 ft" },
        { sqft: 1400, dim: "28 × 50 ft" },
      ],
    },
    {
      blockName: "Block D",
      phase: "Phase II",
      startX: 590,
      startY: 430,
      cols: 5,
      rows: 3,
      prefix: "KK-D",
      facingRow1: "West",
      facingRow2: "South-East",
      roadWidth: 40,
      baseRate: 2200,
      sizes: [
        { sqft: 2400, dim: "40 × 60 ft" },
        { sqft: 1500, dim: "30 × 50 ft" },
        { sqft: 1500, dim: "30 × 50 ft" },
        { sqft: 1800, dim: "36 × 50 ft" },
        { sqft: 2000, dim: "40 × 50 ft" },
      ],
    },
  ];

  // Deterministic realistic status map so SSR & client always match
  const soldSet = new Set(["KK-A01", "KK-A04", "KK-A07", "KK-B02", "KK-B08", "KK-C05", "KK-D01", "KK-D10"]);
  const bookedSet = new Set(["KK-A02", "KK-A11", "KK-B03", "KK-B12", "KK-C01", "KK-C09", "KK-D04"]);
  const holdSet = new Set(["KK-A05", "KK-B06", "KK-C03", "KK-C12", "KK-D07"]);

  blocks.forEach((b) => {
    const plotW = 78;
    const plotH = 54;
    const gapX = 10;
    const gapY = 14;
    let seq = 1;

    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const plotCode = `${b.prefix}${String(seq).padStart(2, "0")}`;
        const spec = b.sizes[c % b.sizes.length];
        const isCorner = c === 0 || c === b.cols - 1;
        const isParkFacing =
          (b.blockName === "Block A" && r === 2) ||
          (b.blockName === "Block C" && r === 0) ||
          (b.blockName === "Block B" && r === 2) ||
          (b.blockName === "Block D" && r === 0);
        const isCommercial = b.blockName === "Block D" && r === 2 && c <= 2;

        const category: PlotCategory = isCommercial
          ? "commercial"
          : isCorner
            ? "corner"
            : isParkFacing
              ? "park_facing"
              : "residential";

        const plcPercent = isCommercial ? 15 : isCorner && isParkFacing ? 12 : isCorner ? 10 : isParkFacing ? 5 : 0;
        const ratePerSqft = isCommercial ? b.baseRate + 350 : b.baseRate;
        const devCharges = Math.round(spec.sqft * 50);
        const baseAmt = spec.sqft * ratePerSqft;
        const totalPrice = Math.round(baseAmt * (1 + plcPercent / 100) + devCharges);

        const status: PlotStatus = soldSet.has(plotCode)
          ? "sold"
          : bookedSet.has(plotCode)
            ? "booked"
            : holdSet.has(plotCode)
              ? "hold"
              : "available";

        plots.push({
          id: `plot-${plotCode.toLowerCase()}`,
          projectId: "kasmandi-kalan",
          plotCode,
          blockName: b.blockName,
          phase: b.phase,
          category,
          sizeSqft: spec.sqft,
          dimensions: spec.dim,
          facing: r === 0 ? b.facingRow1 : b.facingRow2,
          roadWidthFt: isCorner ? 40 : b.roadWidth,
          ratePerSqft,
          plcPercent,
          devCharges,
          totalPrice,
          status,
          mapX: b.startX + c * (plotW + gapX),
          mapY: b.startY + r * (plotH + gapY),
          mapW: plotW,
          mapH: plotH,
          notes:
            category === "commercial"
              ? "High-visibility front boulevard plot ideal for retail/clinic."
              : category === "corner"
                ? "Two-side open corner plot with 40 ft approach access."
                : category === "park_facing"
                  ? "Direct unobstructed view of landscaped central park."
                  : "Standard Vastu-aligned rectangular residential plot.",
          updatedAt: now,
        });
        seq++;
      }
    }
  });

  return plots;
}

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: "stf-admin",
    fullName: "TrustOn Admin",
    email: "trustondevelopers@gmail.com",
    phone: "+91 96160-61166",
    role: "super_admin",
    active: true,
    leadCapacity: 200,
    assignedProjects: ["kasmandi-kalan", "prime-estate"],
  },
  {
    id: "stf-exec-1",
    fullName: "Rohit Verma",
    email: "rohit.verma@trustondevelopers.in",
    phone: "+91 98390-11223",
    role: "sales_executive",
    active: true,
    leadCapacity: 45,
    assignedProjects: ["kasmandi-kalan"],
    lastAssignedAt: "2026-12-27T11:30:00.000Z",
  },
  {
    id: "stf-exec-2",
    fullName: "Ananya Tiwari",
    email: "ananya.tiwari@trustondevelopers.in",
    phone: "+91 98390-44556",
    role: "sales_executive",
    active: true,
    leadCapacity: 45,
    assignedProjects: ["kasmandi-kalan", "prime-estate"],
    lastAssignedAt: "2026-12-27T14:15:00.000Z",
  },
  {
    id: "stf-exec-3",
    fullName: "Saurabh Mishra",
    email: "saurabh.mishra@trustondevelopers.in",
    phone: "+91 98390-77889",
    role: "sales_manager",
    active: true,
    leadCapacity: 60,
    assignedProjects: ["kasmandi-kalan", "prime-estate"],
  },
  {
    id: "stf-tc-1",
    fullName: "Priya Shukla",
    email: "priya.shukla@trustondevelopers.in",
    phone: "+91 99180-22334",
    role: "telecaller",
    active: true,
    leadCapacity: 80,
    assignedProjects: ["kasmandi-kalan"],
    callsToday: 34,
  },
  {
    id: "stf-tc-2",
    fullName: "Deepak Yadav",
    email: "deepak.yadav@trustondevelopers.in",
    phone: "+91 99180-55667",
    role: "telecaller",
    active: true,
    leadCapacity: 80,
    assignedProjects: ["kasmandi-kalan"],
    callsToday: 28,
  },
  {
    id: "stf-acc-1",
    fullName: "Neha Srivastava",
    email: "accounts@trustondevelopers.in",
    phone: "+91 99180-99001",
    role: "accounts",
    active: true,
    leadCapacity: 0,
    assignedProjects: ["kasmandi-kalan", "prime-estate"],
  },
];

export const DEFAULT_LEADS: LeadRecord[] = [
  {
    id: "lead-1001",
    projectId: "kasmandi-kalan",
    interestedPlotCode: "KK-A03",
    name: "Rajesh Kumar Singh",
    phone: "+91 94150-22341",
    phoneNormalized: "9415022341",
    whatsapp: "+91 94150-22341",
    email: "rajesh.singh@example.in",
    city: "Lucknow",
    budget: "₹15L – ₹25L",
    preferredPlotSize: "1,200 sq ft",
    purchaseTimeline: "Within 30 days",
    siteVisitPreference: "In-Person Visit",
    preferredVisitDate: "2026-12-29",
    message: "Looking for an east-facing family plot near the central park.",
    stage: "site_visit_scheduled",
    source: "meta_ads",
    utmSource: "facebook",
    utmMedium: "paid_social",
    utmCampaign: "kk_launch_dec26",
    assignedExecutiveId: "stf-exec-1",
    assignedTelecallerId: "stf-tc-1",
    isDuplicate: false,
    crmSyncStatus: "synced",
    crmExternalId: "TRUVI-849201",
    crmSyncedAt: "2026-12-26T09:14:00.000Z",
    consentAccepted: true,
    nextFollowupAt: "2026-12-29T10:00:00.000Z",
    activities: [
      {
        id: "act-1",
        type: "crm_sync",
        summary: "Synced to TRUVI CRM (ID: TRUVI-849201)",
        actor: "TRUVI Adapter",
        createdAt: "2026-12-26T09:14:00.000Z",
      },
      {
        id: "act-2",
        type: "call",
        summary: "Confirmed Sunday morning pickup from Dubagga.",
        actor: "Priya Shukla",
        createdAt: "2026-12-27T11:20:00.000Z",
      },
    ],
    createdAt: "2026-12-26T09:12:00.000Z",
    updatedAt: "2026-12-27T11:20:00.000Z",
  },
  {
    id: "lead-1002",
    projectId: "kasmandi-kalan",
    interestedPlotCode: "KK-B01",
    name: "Dr. Alok Pandey",
    phone: "+91 98391-67890",
    phoneNormalized: "9839167890",
    whatsapp: "+91 98391-67890",
    email: "alok.pandey@example.in",
    city: "Lucknow",
    budget: "₹25L – ₹40L",
    preferredPlotSize: "1,500 sq ft",
    purchaseTimeline: "Immediate",
    siteVisitPreference: "In-Person Visit",
    stage: "booked",
    source: "google_ads",
    utmSource: "google",
    utmMedium: "cpc",
    utmCampaign: "lucknow_plots_search",
    assignedExecutiveId: "stf-exec-2",
    assignedTelecallerId: "stf-tc-1",
    isDuplicate: false,
    crmSyncStatus: "synced",
    crmExternalId: "TRUVI-849155",
    crmSyncedAt: "2026-12-20T15:02:00.000Z",
    consentAccepted: true,
    activities: [
      {
        id: "act-3",
        type: "stage_change",
        summary: "Plot KK-B03 booked with ₹1,50,000 token via UPI.",
        actor: "Ananya Tiwari",
        createdAt: "2026-12-24T17:45:00.000Z",
      },
    ],
    createdAt: "2026-12-20T15:00:00.000Z",
    updatedAt: "2026-12-24T17:45:00.000Z",
  },
  {
    id: "lead-1003",
    projectId: "kasmandi-kalan",
    interestedPlotCode: "KK-D02",
    name: "Meenakshi Gupta",
    phone: "+91 97950-11209",
    phoneNormalized: "9795011209",
    whatsapp: "+91 97950-11209",
    city: "Kanpur",
    budget: "₹25L – ₹40L",
    preferredPlotSize: "1,500 – 1,800 sq ft",
    purchaseTimeline: "1 – 3 months",
    siteVisitPreference: "Live Video Tour",
    stage: "negotiation",
    source: "youtube",
    utmSource: "youtube",
    utmMedium: "video",
    utmCampaign: "malihabad_corridor_yt",
    assignedExecutiveId: "stf-exec-3",
    assignedTelecallerId: "stf-tc-2",
    isDuplicate: false,
    crmSyncStatus: "synced",
    crmExternalId: "TRUVI-849188",
    crmSyncedAt: "2026-12-23T12:15:00.000Z",
    consentAccepted: true,
    activities: [
      {
        id: "act-4",
        type: "note",
        summary: "Shared legal verification pack & Immediate Registry rebate calculation.",
        actor: "Saurabh Mishra",
        createdAt: "2026-12-26T16:00:00.000Z",
      },
    ],
    createdAt: "2026-12-23T12:10:00.000Z",
    updatedAt: "2026-12-26T16:00:00.000Z",
  },
  {
    id: "lead-1004",
    projectId: "kasmandi-kalan",
    interestedPlotCode: "KK-C02",
    name: "Vivek Awasthi",
    phone: "+91 99190-33812",
    phoneNormalized: "9919033812",
    city: "Hardoi",
    budget: "₹10L – ₹15L",
    preferredPlotSize: "1,000 sq ft",
    purchaseTimeline: "Within 30 days",
    siteVisitPreference: "In-Person Visit",
    stage: "qualified",
    source: "whatsapp",
    utmSource: "whatsapp",
    utmMedium: "broadcast",
    utmCampaign: "wa_hardoi_investors",
    assignedExecutiveId: "stf-exec-1",
    assignedTelecallerId: "stf-tc-2",
    isDuplicate: false,
    crmSyncStatus: "synced",
    crmExternalId: "TRUVI-849210",
    crmSyncedAt: "2026-12-27T08:05:00.000Z",
    consentAccepted: true,
    activities: [],
    createdAt: "2026-12-27T08:02:00.000Z",
    updatedAt: "2026-12-27T08:05:00.000Z",
  },
  {
    id: "lead-1005",
    projectId: "kasmandi-kalan",
    name: "Shalini Dwivedi",
    phone: "+91 94500-77621",
    phoneNormalized: "9450077621",
    city: "Lucknow",
    budget: "₹15L – ₹25L",
    preferredPlotSize: "1,200 sq ft",
    purchaseTimeline: "3 – 6 months",
    siteVisitPreference: "Callback First",
    stage: "new",
    source: "organic",
    utmSource: "google",
    utmMedium: "organic",
    utmCampaign: "brand_direct",
    assignedExecutiveId: "stf-exec-2",
    assignedTelecallerId: "stf-tc-1",
    isDuplicate: false,
    crmSyncStatus: "pending",
    consentAccepted: true,
    activities: [],
    createdAt: "2026-12-28T05:10:00.000Z",
    updatedAt: "2026-12-28T05:10:00.000Z",
  },
  {
    id: "lead-1006",
    projectId: "kasmandi-kalan",
    interestedPlotCode: "KK-A03",
    name: "Rajesh K. Singh",
    phone: "9415022341",
    phoneNormalized: "9415022341",
    city: "Lucknow",
    budget: "₹15L – ₹25L",
    preferredPlotSize: "1,200 sq ft",
    purchaseTimeline: "Within 30 days",
    siteVisitPreference: "In-Person Visit",
    stage: "contacted",
    source: "google_ads",
    utmSource: "google",
    utmMedium: "cpc",
    utmCampaign: "lucknow_plots_search",
    assignedExecutiveId: "stf-exec-1",
    isDuplicate: true,
    duplicateOfLeadId: "lead-1001",
    crmSyncStatus: "duplicate",
    consentAccepted: true,
    activities: [
      {
        id: "act-5",
        type: "crm_sync",
        summary: "Flagged as duplicate of lead-1001 (matched normalized phone 9415022341).",
        actor: "TRUVI Deduplication",
        createdAt: "2026-12-27T18:10:00.000Z",
      },
    ],
    createdAt: "2026-12-27T18:10:00.000Z",
    updatedAt: "2026-12-27T18:10:00.000Z",
  },
];

export const DEFAULT_VISITS: SiteVisitRecord[] = [
  {
    id: "vis-101",
    projectId: "kasmandi-kalan",
    leadId: "lead-1001",
    visitorName: "Rajesh Kumar Singh",
    visitorPhone: "+91 94150-22341",
    preferredPlotCode: "KK-A03",
    scheduledDate: "2026-12-29",
    scheduledSlot: "10:30 AM – 12:00 PM",
    mode: "in_person",
    pickupRequired: true,
    pickupAddress: "Dubagga Chauraha, Hardoi Road",
    assignedExecutiveId: "stf-exec-1",
    status: "scheduled",
    createdAt: "2026-12-27T11:25:00.000Z",
  },
  {
    id: "vis-102",
    projectId: "kasmandi-kalan",
    leadId: "lead-1003",
    visitorName: "Meenakshi Gupta",
    visitorPhone: "+91 97950-11209",
    preferredPlotCode: "KK-D02",
    scheduledDate: "2026-12-28",
    scheduledSlot: "04:00 PM – 04:45 PM",
    mode: "video_tour",
    pickupRequired: false,
    assignedExecutiveId: "stf-exec-3",
    status: "completed",
    feedback: "Liked the 40 ft boulevard frontage; requested final quote for KK-D02.",
    createdAt: "2026-12-25T10:00:00.000Z",
  },
];

export const DEFAULT_BOOKINGS: BookingRecord[] = [
  {
    id: "bk-201",
    bookingCode: "KK-BK-2026-001",
    projectId: "kasmandi-kalan",
    plotId: "plot-kk-b03",
    plotCode: "KK-B03",
    leadId: "lead-1002",
    customerName: "Dr. Alok Pandey",
    customerPhone: "+91 98391-67890",
    customerEmail: "alok.pandey@example.in",
    agreedPrice: 1350000,
    bookingAmount: 150000,
    paymentPlan: "Immediate Registry Plan (5% Rebate)",
    bookingDate: "2026-12-24",
    executiveId: "stf-exec-2",
    status: "confirmed",
    notes: "Registry targeted for mid-January 2027.",
    createdAt: "2026-12-24T17:45:00.000Z",
  },
  {
    id: "bk-202",
    bookingCode: "KK-BK-2026-002",
    projectId: "kasmandi-kalan",
    plotId: "plot-kk-a02",
    plotCode: "KK-A02",
    customerName: "Harshvardhan Trivedi",
    customerPhone: "+91 98380-12004",
    agreedPrice: 1680000,
    bookingAmount: 500000,
    paymentPlan: "Standard 60-Day Plan",
    bookingDate: "2026-12-18",
    executiveId: "stf-exec-1",
    status: "confirmed",
    createdAt: "2026-12-18T12:30:00.000Z",
  },
];

export const DEFAULT_PAYMENTS: PaymentRecord[] = [
  {
    id: "pay-301",
    bookingId: "bk-201",
    bookingCode: "KK-BK-2026-001",
    plotCode: "KK-B03",
    customerName: "Dr. Alok Pandey",
    receiptNo: "TD-RCP-2026-0041",
    amount: 150000,
    paymentMode: "upi",
    referenceNo: "UTR435910293841",
    milestone: "Booking Token",
    paidAt: "2026-12-24T17:40:00.000Z",
    status: "verified",
    collectedBy: "Neha Srivastava",
  },
  {
    id: "pay-302",
    bookingId: "bk-202",
    bookingCode: "KK-BK-2026-002",
    plotCode: "KK-A02",
    customerName: "Harshvardhan Trivedi",
    receiptNo: "TD-RCP-2026-0038",
    amount: 200000,
    paymentMode: "bank_transfer",
    referenceNo: "NEFT26121800412",
    milestone: "Booking Token",
    paidAt: "2026-12-18T12:10:00.000Z",
    status: "verified",
    collectedBy: "Neha Srivastava",
  },
  {
    id: "pay-303",
    bookingId: "bk-202",
    bookingCode: "KK-BK-2026-002",
    plotCode: "KK-A02",
    customerName: "Harshvardhan Trivedi",
    receiptNo: "TD-RCP-2026-0044",
    amount: 300000,
    paymentMode: "cheque",
    referenceNo: "CHQ-882104-SBI",
    milestone: "Allotment Installment",
    paidAt: "2026-12-26T15:00:00.000Z",
    status: "pending",
    collectedBy: "Rohit Verma",
  },
];

export const DEFAULT_CAMPAIGNS: CampaignRecord[] = [
  {
    id: "cmp-1",
    projectId: "kasmandi-kalan",
    name: "Kasmandi Kalan Launch — Meta Lead Gen",
    platform: "meta",
    utmCampaign: "kk_launch_dec26",
    budgetSpent: 85000,
    startDate: "2026-12-01",
    status: "active",
  },
  {
    id: "cmp-2",
    projectId: "kasmandi-kalan",
    name: "Lucknow Plots High-Intent Search",
    platform: "google",
    utmCampaign: "lucknow_plots_search",
    budgetSpent: 62000,
    startDate: "2026-12-05",
    status: "active",
  },
  {
    id: "cmp-3",
    projectId: "kasmandi-kalan",
    name: "Malihabad Corridor Drone Tour YT",
    platform: "youtube",
    utmCampaign: "malihabad_corridor_yt",
    budgetSpent: 34000,
    startDate: "2026-12-10",
    status: "active",
  },
  {
    id: "cmp-4",
    projectId: "kasmandi-kalan",
    name: "Hardoi Belt WhatsApp Broadcast",
    platform: "whatsapp",
    utmCampaign: "wa_hardoi_investors",
    budgetSpent: 12000,
    startDate: "2026-12-15",
    status: "active",
  },
];

export const DEFAULT_CRM_LOGS: CrmSyncLogRecord[] = [
  {
    id: "crmlog-1",
    leadId: "lead-1001",
    leadName: "Rajesh Kumar Singh",
    endpoint: "TRUVI /v1/leads",
    status: "synced",
    responseStatus: 201,
    responseBody: '{"ok":true,"externalId":"TRUVI-849201","assigned":"Rohit Verma"}',
    attemptCount: 1,
    payloadSummary: "facebook / kk_launch_dec26 · Plot KK-A03",
    createdAt: "2026-12-26T09:14:00.000Z",
  },
  {
    id: "crmlog-2",
    leadId: "lead-1006",
    leadName: "Rajesh K. Singh",
    endpoint: "TRUVI Deduplication Guard",
    status: "duplicate",
    responseStatus: 200,
    responseBody: '{"ok":true,"duplicate":true,"matchedLeadId":"lead-1001"}',
    attemptCount: 1,
    payloadSummary: "Duplicate phone 9415022341 linked to lead-1001",
    createdAt: "2026-12-27T18:10:00.000Z",
  },
];

export const DEFAULT_AUDIT_LOGS: AuditLogRecord[] = [
  {
    id: "aud-1",
    actorEmail: "trustondevelopers@gmail.com",
    actorRole: "super_admin",
    action: "PLOT_BOOKING_CONFIRMED",
    entityType: "booking",
    entityId: "KK-BK-2026-001",
    summary: "Plot KK-B03 marked booked for Dr. Alok Pandey (₹13.50L).",
    createdAt: "2026-12-24T17:45:00.000Z",
  },
  {
    id: "aud-2",
    actorEmail: "accounts@trustondevelopers.in",
    actorRole: "accounts",
    action: "PAYMENT_VERIFIED",
    entityType: "payment",
    entityId: "TD-RCP-2026-0041",
    summary: "Verified UPI booking token ₹1,50,000 (UTR435910293841).",
    createdAt: "2026-12-24T18:12:00.000Z",
  },
];
