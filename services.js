/* Security helper: escape untrusted text before inserting into HTML */
function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// =========================================
// SERVSITE — SERVICES & PROVIDERS DIRECTORY
// 42 Verified Local Services across 8 Categories
// =========================================

const CATEGORIES = [
  { id: "home-repair", label: "Home Repair", icon: "fa-screwdriver-wrench" },
  { id: "health", label: "Health & Medical", icon: "fa-heart-pulse" },
  { id: "beauty", label: "Beauty & Grooming", icon: "fa-wand-magic-sparkles" },
  { id: "cleaning", label: "Cleaning & Pest", icon: "fa-broom" },
  { id: "education", label: "Education & Tutors", icon: "fa-graduation-cap" },
  { id: "auto", label: "Auto & Travel", icon: "fa-car" },
  { id: "tech", label: "Tech & Appliances", icon: "fa-microchip" },
  { id: "events", label: "Events & Home Care", icon: "fa-champagne-glasses" },
];

const SERVICES_DATA = [
  // 1. HOME REPAIR (6)
  {
    id: 1, name: "Plumber — Pipe & Leak Fix", provider: "Ramesh Plumbing Works", category: "home-repair",
    rating: 4.9, bookings: 312, price: 199, exp: "8 yrs", eta: "30 min", available: true, verified: true,
    icon: "fa-faucet-drip",
    desc: "Fast repair for leaking taps, blocked drains, overhead tanks & bathroom fittings.",
    keywords: "pipe leak tap water drain toilet sink bathroom plumbing",
    tasks: ["Tap & shower leakage fix", "Pipe joint sealing", "Drain & sink unclogging", "Water tank connection"],
  },
  {
    id: 2, name: "Electrician — Wiring & Board", provider: "Shakti Electrical Care", category: "home-repair",
    rating: 4.9, bookings: 389, price: 149, exp: "10 yrs", eta: "25 min", available: true, verified: true,
    icon: "fa-bolt",
    desc: "Safe fault finding, MCB trip fixes, ceiling fan, switchboard & inverter wiring.",
    keywords: "wire light fan switchboard short circuit mcb power current electrical",
    tasks: ["Switchboard & socket repair", "Fan & LED installation", "Short circuit troubleshooting", "MCB & fuse replacement"],
  },
  {
    id: 3, name: "Carpenter — Furniture Repair", provider: "Vishwakarma Woodworks", category: "home-repair",
    rating: 4.7, bookings: 164, price: 249, exp: "9 yrs", eta: "45 min", available: true, verified: true,
    icon: "fa-hammer",
    desc: "Door hinges, cupboard locks, bed repair, modular shelves & custom wood fittings.",
    keywords: "wood door lock hinge bed cupboard furniture shelf drill",
    tasks: ["Door lock & handle replacement", "Bed & sofa frame fix", "Cupboard hinge alignment", "Wall shelf mounting"],
  },
  {
    id: 4, name: "Painter — Interior & Exterior", provider: "Rangoli Wall Decor", category: "home-repair",
    rating: 4.8, bookings: 118, price: 499, exp: "7 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-paint-roller",
    desc: "Smooth putty, damp-proof primer, washable emulsion & texture wall painting.",
    keywords: "paint wall putty color room waterproof texture exterior interior",
    tasks: ["Wall crack putty filling", "Primer & double coat paint", "Dampness waterproofing", "Free shade consultation"],
  },
  {
    id: 5, name: "AC Technician — Service & Gas", provider: "CoolBreeze AC Solutions", category: "home-repair",
    rating: 4.8, bookings: 274, price: 399, exp: "6 yrs", eta: "40 min", available: true, verified: true,
    icon: "fa-snowflake",
    desc: "Split & window AC jet-cleaning, cooling check, gas refill & installation.",
    keywords: "ac cooling gas refill split window service repair installation",
    tasks: ["Foam-jet indoor cleaning", "Gas pressure & leak test", "Drain pipe flush", "Cooling performance check"],
  },
  {
    id: 6, name: "Inverter & UPS Specialist", provider: "PowerBackup Experts", category: "home-repair",
    rating: 4.6, bookings: 92, price: 299, exp: "6 yrs", eta: "60 min", available: false, verified: true,
    icon: "fa-car-battery",
    desc: "Inverter battery water top-up, backup diagnostics, wiring & new setup.",
    keywords: "inverter ups battery power backup charging wire",
    tasks: ["Battery distilled water refill", "Charging & load testing", "Terminal cleaning", "Single/double battery setup"],
  },

  // 2. HEALTH & MEDICAL (5)
  {
    id: 7, name: "General Physician (Doctor)", provider: "Dr. A. K. Verma Clinic", category: "health",
    rating: 4.9, bookings: 420, price: 350, exp: "12 yrs", eta: "35 min", available: true, verified: true,
    icon: "fa-stethoscope",
    desc: "Home visit or online consultation for fever, cold, BP, diabetes & routine checkups.",
    keywords: "doctor medical fever cold clinic health checkup bp physician",
    tasks: ["Health & vitals checkup", "Digital prescription", "Fever & infection care", "Follow-up advice"],
  },
  {
    id: 8, name: "Home Nurse & Elderly Care", provider: "SevaCare Nursing Team", category: "health",
    rating: 4.8, bookings: 138, price: 699, exp: "7 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-user-nurse",
    desc: "Trained nursing staff for injections, wound dressing, IV drip & senior support.",
    keywords: "nurse elderly care injection dressing patient hospital home",
    tasks: ["Injection & IV monitoring", "Post-surgery wound care", "BP/Sugar tracking", "Senior mobility assistance"],
  },
  {
    id: 9, name: "Physiotherapist at Home", provider: "ActiveMove Physio", category: "health",
    rating: 4.8, bookings: 112, price: 450, exp: "8 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-person-walking",
    desc: "Back pain, knee stiffness, sports injury recovery & guided therapy sessions.",
    keywords: "physio pain back knee joint therapy exercise recovery",
    tasks: ["Pain assessment", "Manual therapy & stretching", "Posture guidance", "Recovery exercise plan"],
  },
  {
    id: 10, name: "Blood Test & Lab Sample", provider: "MediCheck Diagnostics", category: "health",
    rating: 4.7, bookings: 256, price: 299, exp: "9 yrs", eta: "Morning slot", available: true, verified: true,
    icon: "fa-vial",
    desc: "Hygienic home blood & urine sample collection with digital lab reports in 24 hrs.",
    keywords: "blood test lab pathology sample sugar thyroid cbc report",
    tasks: ["Sterile home collection", "CBC, Sugar & Lipid tests", "Digital PDF report", "Accurate barcode tracking"],
  },
  {
    id: 11, name: "Dentist Consultation", provider: "SmileCare Dental Hub", category: "health",
    rating: 4.7, bookings: 89, price: 300, exp: "10 yrs", eta: "By slot", available: false, verified: true,
    icon: "fa-tooth",
    desc: "Video or clinic booking for toothache, scaling, cavity checks & braces guidance.",
    keywords: "dentist teeth toothache cavity scaling dental smile",
    tasks: ["Oral checkup & advice", "Toothache relief guidance", "Scaling & polishing slot", "Cavity treatment plan"],
  },

  // 3. BEAUTY & GROOMING (5)
  {
    id: 12, name: "Bridal Make-up Artist", provider: "Neha Bridal Studio", category: "beauty",
    rating: 4.9, bookings: 215, price: 3499, exp: "7 yrs", eta: "By slot", available: true, verified: true,
    icon: "fa-wand-magic-sparkles",
    desc: "HD & airbrush bridal makeup, saree draping, hair styling & jewellery setting.",
    keywords: "makeup bridal wedding parlour salon beauty artist hd airbrush",
    tasks: ["HD/Airbrush bridal makeup", "Hair bun & floral styling", "Dupatta & saree draping", "Pre-bridal skin prep"],
  },
  {
    id: 13, name: "Party Make-up & Hair", provider: "GlowUp Makeover Team", category: "beauty",
    rating: 4.8, bookings: 194, price: 999, exp: "5 yrs", eta: "60 min", available: true, verified: true,
    icon: "fa-face-smile-beam",
    desc: "Elegant natural or glam party makeup & curls delivered right at your home.",
    keywords: "party makeup hair styling parlour salon beauty curls",
    tasks: ["Long-lasting party base", "Eye makeup & lashes", "Curls or sleek styling", "Touch-up tips"],
  },
  {
    id: 14, name: "Men's Haircut & Grooming", provider: "Classic Trim At-Home", category: "beauty",
    rating: 4.7, bookings: 263, price: 199, exp: "6 yrs", eta: "35 min", available: true, verified: true,
    icon: "fa-scissors",
    desc: "Hygienic haircut, beard styling, head massage & detan pack with sanitized tools.",
    keywords: "haircut barber beard shave massage men salon grooming",
    tasks: ["Trendy haircut & trim", "Beard shaping", "Relaxing oil head massage", "Single-use cape & blades"],
  },
  {
    id: 15, name: "Facial & Skincare Ritual", provider: "PureGlow Beauty Care", category: "beauty",
    rating: 4.8, bookings: 147, price: 599, exp: "5 yrs", eta: "50 min", available: true, verified: true,
    icon: "fa-spa",
    desc: "Fruit, gold, and hydra facials with clean-up, threading & waxing at home.",
    keywords: "facial skincare cleanup glow waxing threading parlour spa",
    tasks: ["Deep pore cleansing", "Exfoliation & steam", "Relaxing face massage", "Glow mask finish"],
  },
  {
    id: 16, name: "Bridal Mehendi Artist", provider: "Kala Mehendi Creations", category: "beauty",
    rating: 4.9, bookings: 132, price: 1299, exp: "8 yrs", eta: "By slot", available: false, verified: true,
    icon: "fa-palette",
    desc: "Intricate Rajasthani, Arabic & bridal henna designs using 100% organic cone.",
    keywords: "mehendi henna bridal wedding arabic design hand art",
    tasks: ["Organic dark-stain henna", "Full bridal arms & feet", "Family guest packages", "Arabic & minimalist art"],
  },

  // 4. CLEANING & PEST (5)
  {
    id: 17, name: "Full Home Deep Cleaning", provider: "SparkleHome Cleaners", category: "cleaning",
    rating: 4.8, bookings: 288, price: 1499, exp: "7 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-broom",
    desc: "Complete room-by-room scrubbing, dusting, floor buffing & glass cleaning.",
    keywords: "clean deep cleaning house keeping maid dusting floor scrubbing",
    tasks: ["Floor machine scrubbing", "Fans, lights & switch dusting", "Window glass & grills", "Balcony wash"],
  },
  {
    id: 18, name: "Kitchen Degreasing Clean", provider: "FreshKitchen Pros", category: "cleaning",
    rating: 4.7, bookings: 176, price: 699, exp: "5 yrs", eta: "60 min", available: true, verified: true,
    icon: "fa-sink",
    desc: "Oil stain removal from chimney, gas stove, slab, tiles & modular cabinets.",
    keywords: "kitchen chimney oil grease clean stove cabinet tile",
    tasks: ["Chimney exterior degrease", "Gas stove deep wash", "Cabinet fronts wipe-down", "Sink & tile sanitization"],
  },
  {
    id: 19, name: "Sofa & Carpet Dry Clean", provider: "SoftClean Upholstery", category: "cleaning",
    rating: 4.8, bookings: 159, price: 499, exp: "6 yrs", eta: "50 min", available: true, verified: true,
    icon: "fa-couch",
    desc: "Vacuuming, foam shampooing & stain lifting for fabric sofas, chairs & carpets.",
    keywords: "sofa carpet dry clean shampoo stain vacuum furniture",
    tasks: ["Heavy dust vacuuming", "Safe foam shampoo wash", "Odor & stain removal", "Quick-dry extraction"],
  },
  {
    id: 20, name: "Bathroom Sanitization", provider: "HygieneFirst Crew", category: "cleaning",
    rating: 4.7, bookings: 205, price: 349, exp: "5 yrs", eta: "45 min", available: true, verified: true,
    icon: "fa-shower",
    desc: "Hard-water scale removal from tiles, taps, mirrors, commode & exhaust fan.",
    keywords: "bathroom toilet tile hard water clean washroom sanitization",
    tasks: ["Tile & grout scrubbing", "Hard-water tap polish", "Mirror & glass shine", "Disinfectant finish"],
  },
  {
    id: 21, name: "Pest Control Service", provider: "ShieldPest Solutions", category: "cleaning",
    rating: 4.6, bookings: 141, price: 799, exp: "8 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-bug-slash",
    desc: "Odorless gel & spray treatment for cockroaches, ants, termites & mosquitoes.",
    keywords: "pest control cockroach termite ant mosquito spray gel",
    tasks: ["Kitchen gel baiting", "Safe low-odor spray", "Crack & drain treatment", "30-day service warranty"],
  },

  // 5. EDUCATION & TUTORS (5)
  {
    id: 22, name: "Maths & Science Home Tutor", provider: "VidyaSetu Tutors", category: "education",
    rating: 4.9, bookings: 234, price: 299, exp: "6 yrs", eta: "Demo available", available: true, verified: true,
    icon: "fa-square-root-variable",
    desc: "1-on-1 Classes 6–12 coaching for CBSE, ICSE & Bihar Board with weekly tests.",
    keywords: "tutor teacher maths science coaching tuition study cbse bseb",
    tasks: ["Concept-first teaching", "Homework & board prep", "Weekly mock tests", "Parent progress updates"],
  },
  {
    id: 23, name: "Spoken English Coach", provider: "FluentStep Academy", category: "education",
    rating: 4.8, bookings: 178, price: 349, exp: "5 yrs", eta: "Online/Home", available: true, verified: true,
    icon: "fa-comments",
    desc: "Confidence-building conversation practice, grammar, interview & viva prep.",
    keywords: "english spoken grammar communication interview coaching tutor",
    tasks: ["Daily speaking drills", "Grammar & vocabulary", "Interview & viva practice", "Pronunciation feedback"],
  },
  {
    id: 24, name: "Coding & BCA Tutor", provider: "CodeMentor Muzaffarpur", category: "education",
    rating: 4.9, bookings: 146, price: 399, exp: "5 yrs", eta: "Online/Home", available: true, verified: true,
    icon: "fa-laptop-code",
    desc: "Practical coaching in HTML, CSS, JavaScript, Python, Flask, C/C++ & MySQL.",
    keywords: "coding computer python html css js sql flask bca tutor",
    tasks: ["Live coding sessions", "Project & viva mentoring", "SQL & DSA basics", "GitHub portfolio setup"],
  },
  {
    id: 25, name: "Primary Kids Home Tutor", provider: "BrightMinds Home Tuition", category: "education",
    rating: 4.8, bookings: 162, price: 249, exp: "7 yrs", eta: "Demo available", available: true, verified: true,
    icon: "fa-book-open-reader",
    desc: "Patient all-subject home tutoring for Nursery to Class 5 with fun activities.",
    keywords: "kids primary tutor nursery homework reading writing all subject",
    tasks: ["Daily homework help", "Reading & handwriting", "Basic maths games", "Exam revision sheets"],
  },
  {
    id: 26, name: "Competitive Exam Mentor", provider: "Lakshya Study Circle", category: "education",
    rating: 4.7, bookings: 109, price: 449, exp: "8 yrs", eta: "By slot", available: false, verified: true,
    icon: "fa-bullseye",
    desc: "Reasoning, aptitude & GK preparation for SSC, Railway, Banking & entrance tests.",
    keywords: "ssc railway banking reasoning aptitude exam mentor coaching",
    tasks: ["Shortcut trick sessions", "Timed quiz practice", "Previous paper review", "Study timetable plan"],
  },

  // 6. AUTO & TRAVEL (5)
  {
    id: 27, name: "Bike Mechanic & Service", provider: "FastGear Two-Wheelers", category: "auto",
    rating: 4.8, bookings: 304, price: 249, exp: "9 yrs", eta: "25 min", available: true, verified: true,
    icon: "fa-motorcycle",
    desc: "Doorstep oil change, puncture fix, brake tuning, clutch & breakdown rescue.",
    keywords: "bike scooter mechanic puncture oil brake chain repair garage",
    tasks: ["Emergency breakdown fix", "Engine oil & filter change", "Brake & chain adjustment", "Battery jump-start"],
  },
  {
    id: 28, name: "Car Mechanic & Breakdown", provider: "HighwayFix Auto Care", category: "auto",
    rating: 4.8, bookings: 198, price: 499, exp: "11 yrs", eta: "35 min", available: true, verified: true,
    icon: "fa-wrench",
    desc: "Car jump-start, flat tyre, scanner diagnostics, overheating & periodic service.",
    keywords: "car mechanic engine breakdown tyre battery jumpstart garage",
    tasks: ["Dead battery jump-start", "Tyre puncture & stepney", "Coolant & oil check", "On-spot diagnostics"],
  },
  {
    id: 29, name: "Local Cab & Taxi Ride", provider: "CityDrive Cabs", category: "auto",
    rating: 4.7, bookings: 342, price: 299, exp: "6 yrs", eta: "15 min", available: true, verified: true,
    icon: "fa-taxi",
    desc: "Clean AC hatchbacks & sedans for station pickup, hospital visits & city trips.",
    keywords: "cab taxi ride travel car auto booking pickup drop station",
    tasks: ["AC sedan & hatchback", "Station/airport pickup", "Verified polite drivers", "Upfront fare estimate"],
  },
  {
    id: 30, name: "Outstation Car Rental", provider: "BiharYatra Travels", category: "auto",
    rating: 4.8, bookings: 165, price: 1899, exp: "10 yrs", eta: "Advance slot", available: true, verified: true,
    icon: "fa-route",
    desc: "Round-trip SUVs, Innovas & tempo travellers for Patna, weddings & family tours.",
    keywords: "rental outstation suv innova tempo travel trip tour wedding",
    tasks: ["SUV & Innova available", "Experienced highway drivers", "One-way & round trips", "Transparent per-km billing"],
  },
  {
    id: 31, name: "Car Wash & Detailing", provider: "GlossRide Studio", category: "auto",
    rating: 4.7, bookings: 137, price: 399, exp: "4 yrs", eta: "45 min", available: true, verified: true,
    icon: "fa-soap",
    desc: "Foam pressure wash, interior vacuuming, dashboard polish & tyre dressing.",
    keywords: "car wash detailing foam vacuum polish interior clean",
    tasks: ["Snow-foam exterior wash", "Interior mat vacuuming", "Dashboard UV polish", "Glass streak-free wipe"],
  },

  // 7. TECH & APPLIANCES (6)
  {
    id: 32, name: "Laptop & PC Repair", provider: "ByteFix Tech Lab", category: "tech",
    rating: 4.9, bookings: 248, price: 299, exp: "8 yrs", eta: "45 min", available: true, verified: true,
    icon: "fa-laptop",
    desc: "Windows install, SSD/RAM upgrade, virus removal, hinge & screen replacement.",
    keywords: "laptop computer pc windows ssd ram repair format virus",
    tasks: ["OS install & optimization", "SSD/RAM speed upgrade", "Overheating paste service", "Data backup support"],
  },
  {
    id: 33, name: "Mobile Screen & Battery", provider: "QuickPhone Care", category: "tech",
    rating: 4.7, bookings: 289, price: 399, exp: "6 yrs", eta: "40 min", available: true, verified: true,
    icon: "fa-mobile-screen-button",
    desc: "Cracked display, battery drain, charging port & speaker repair for all brands.",
    keywords: "mobile phone screen display battery charging repair smartphone",
    tasks: ["Display replacement", "Battery health swap", "Charging jack repair", "90-day part warranty"],
  },
  {
    id: 34, name: "Refrigerator Repair", provider: "FrostCare Appliances", category: "tech",
    rating: 4.8, bookings: 152, price: 299, exp: "9 yrs", eta: "50 min", available: true, verified: true,
    icon: "fa-temperature-low",
    desc: "Not cooling, gas leak, compressor relay, thermostat & gasket repair.",
    keywords: "fridge refrigerator cooling gas freezer repair appliance",
    tasks: ["Cooling diagnostics", "Thermostat & relay check", "Gas refilling", "Door rubber sealing"],
  },
  {
    id: 35, name: "Washing Machine Repair", provider: "SpinFix Services", category: "tech",
    rating: 4.7, bookings: 144, price: 299, exp: "7 yrs", eta: "50 min", available: true, verified: true,
    icon: "fa-shirt",
    desc: "Top & front-load drum, drain pump, spin motor & PCB board repairs.",
    keywords: "washing machine spin drain drum pcb motor repair",
    tasks: ["Water drain fix", "Motor & belt replacement", "PCB error troubleshooting", "Tub descaling"],
  },
  {
    id: 36, name: "RO Water Purifier Service", provider: "PureDrop RO Care", category: "tech",
    rating: 4.8, bookings: 211, price: 249, exp: "6 yrs", eta: "35 min", available: true, verified: true,
    icon: "fa-droplet",
    desc: "Filter change, membrane cleaning, TDS check & leakage repair for all RO brands.",
    keywords: "ro water purifier filter tds membrane aquaguard kent service",
    tasks: ["Digital TDS check", "Sediment & carbon filter", "UV lamp / membrane test", "New RO installation"],
  },
  {
    id: 37, name: "CCTV Camera Installation", provider: "SecureEye Systems", category: "tech",
    rating: 4.9, bookings: 129, price: 799, exp: "7 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-video",
    desc: "HD & Wi-Fi CCTV fitting for homes/shops with mobile live-view configuration.",
    keywords: "cctv camera security dvr wifi installation shop home",
    tasks: ["Camera mounting & cabling", "DVR/NVR configuration", "Mobile app live-view", "Night-vision testing"],
  },

  // 8. EVENTS & HOME CARE (5)
  {
    id: 38, name: "Wedding & Event Photographer", provider: "FrameMagic Studio", category: "events",
    rating: 4.9, bookings: 173, price: 2499, exp: "8 yrs", eta: "By slot", available: true, verified: true,
    icon: "fa-camera",
    desc: "Candid photography, cinematic reels, pre-wedding & birthday shoot packages.",
    keywords: "photo photographer camera wedding birthday candid video reel",
    tasks: ["HD candid coverage", "Edited digital album", "Reels & highlights", "Birthday & ring shoots"],
  },
  {
    id: 39, name: "Balloon & Event Decorator", provider: "Utsav Decor Hub", category: "events",
    rating: 4.8, bookings: 158, price: 999, exp: "5 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-champagne-glasses",
    desc: "Birthday arches, anniversary backdrops, haldi/mehendi florals & fairy lights.",
    keywords: "decoration balloon birthday wedding anniversary party lights",
    tasks: ["Custom theme backdrop", "Balloon ring & arch", "Warm LED fairy lights", "Cleanup guidance"],
  },
  {
    id: 40, name: "Home Catering & Party Chef", provider: "Swad Kitchen Catering", category: "events",
    rating: 4.8, bookings: 121, price: 1999, exp: "9 yrs", eta: "Advance slot", available: true, verified: true,
    icon: "fa-utensils",
    desc: "Hygienic North Indian, Bihari & veg/non-veg catering for small house parties.",
    keywords: "catering chef cook food party dinner wedding meal",
    tasks: ["Custom party menu", "Fresh hygienic cooking", "Serving staff option", "10–200 guest capacity"],
  },
  {
    id: 41, name: "Movers & Packers", provider: "SafeShift Relocations", category: "events",
    rating: 4.7, bookings: 134, price: 2499, exp: "8 yrs", eta: "Advance slot", available: true, verified: true,
    icon: "fa-truck-moving",
    desc: "Careful bubble-wrap packing, loading, transport & unloading for home shifting.",
    keywords: "movers packers shifting house luggage truck transport",
    tasks: ["Multi-layer box packing", "Furniture disassembly", "Covered transport vehicle", "Careful unloading"],
  },
  {
    id: 42, name: "Gardener & Lawn Care", provider: "GreenLeaf Gardening", category: "events",
    rating: 4.6, bookings: 86, price: 299, exp: "5 yrs", eta: "Same day", available: true, verified: true,
    icon: "fa-seedling",
    desc: "Terrace garden setup, plant pruning, repotting, organic compost & lawn mowing.",
    keywords: "garden gardener plant lawn grass trimming pot terrace",
    tasks: ["Plant trimming & shaping", "Soil & compost refresh", "New pot setup", "Seasonal watering tips"],
  },
];

// =========================================
// STATE & DOM REFERENCES
// =========================================
let activeCategory = "all";
let searchQuery = "";
let viewMode = "grid"; // "grid" (all together) | "grouped" (by category)
let sortMode = "featured";
let availableOnly = false;
let savedOnly = false;
let savedIds = JSON.parse(localStorage.getItem("servsite_saved_services") || "[]");
let selectedService = null;

const filterBar = document.getElementById("filterBar");
const directoryContainer = document.getElementById("directoryContainer");
const resultCount = document.getElementById("resultCount");
const searchInput = document.getElementById("searchInput");
const heroSearchInput = document.getElementById("heroSearchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const sortSelect = document.getElementById("sortSelect");
const availableOnlyBtn = document.getElementById("availableOnlyBtn");
const savedOnlyBtn = document.getElementById("savedOnlyBtn");
const savedCount = document.getElementById("savedCount");
const viewAllBtn = document.getElementById("viewAllBtn");
const viewCategoryBtn = document.getElementById("viewCategoryBtn");
const statTotalServices = document.getElementById("statTotalServices");
const statAvailableNow = document.getElementById("statAvailableNow");

// Modals
const detailModal = document.getElementById("detailModal");
const detailContent = document.getElementById("detailContent");
const closeDetailModal = document.getElementById("closeDetailModal");
const bookingModal = document.getElementById("bookingModal");
const bookingTitle = document.getElementById("bookingTitle");
const bookingBadge = document.getElementById("bookingBadge");
const bookingSub = document.getElementById("bookingSub");
const closeModal = document.getElementById("closeModal");
const bookingForm = document.getElementById("bookingForm");
const gpsBtn = document.getElementById("gpsBtn");
const userLocation = document.getElementById("userLocation");
const bookingDate = document.getElementById("bookingDate");
const toastEl = document.getElementById("toast");

// Helper map
const categoryMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// =========================================
// NAVBAR & MOBILE SEARCH
// =========================================
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
const searchContainer = document.getElementById("searchContainer");
const mobileSearch = document.getElementById("mobileSearch");
const navbar = document.querySelector(".navbar");

if (hamburger && navLinks) {
  const toggleMenu = () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("active");
    if (navLinks.classList.contains("active") && searchContainer) {
      searchContainer.classList.remove("search-active");
    }
  };
  hamburger.addEventListener("click", toggleMenu);
  hamburger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleMenu();
    }
  });
}

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    hamburger?.classList.remove("active");
    navLinks?.classList.remove("active");
  });
});

if (mobileSearch && searchContainer) {
  mobileSearch.addEventListener("click", (e) => {
    e.stopPropagation();
    searchContainer.classList.toggle("search-active");
    if (searchContainer.classList.contains("search-active")) {
      hamburger?.classList.remove("active");
      navLinks?.classList.remove("active");
      setTimeout(() => searchInput?.focus(), 100);
    }
  });
}

document.addEventListener("click", (e) => {
  if (
    searchContainer &&
    !searchContainer.contains(e.target) &&
    e.target !== mobileSearch
  ) {
    searchContainer.classList.remove("search-active");
  }
});

window.addEventListener("scroll", () => {
  navbar?.classList.toggle("scrolled", window.scrollY > 40);
});

// =========================================
// TOAST
// =========================================
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
}

// =========================================
// FILTER CHIPS & STATS
// =========================================
function updateStats() {
  if (statTotalServices) statTotalServices.textContent = SERVICES_DATA.length;
  if (statAvailableNow) {
    statAvailableNow.textContent = SERVICES_DATA.filter((s) => s.available).length;
  }
  if (savedCount) savedCount.textContent = savedIds.length;
}

function renderFilterChips() {
  const chips = [
    { id: "all", label: "All Services", icon: "fa-border-all", count: SERVICES_DATA.length },
    ...CATEGORIES.map((c) => ({
      ...c,
      count: SERVICES_DATA.filter((s) => s.category === c.id).length,
    })),
  ];

  filterBar.innerHTML = chips
    .map(
      (c) => `
      <button
        type="button"
        class="filter-btn ${activeCategory === c.id ? "active" : ""}"
        data-category="${c.id}"
      >
        <i class="fa-solid ${c.icon}"></i>
        <span>${c.label}</span>
        <span class="chip-count">${c.count}</span>
      </button>
    `
    )
    .join("");

  filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      renderFilterChips();
      renderDirectory();
    });
  });
}

// =========================================
// FILTERING & SORTING
// =========================================
function getFilteredServices() {
  const q = searchQuery.toLowerCase().trim();
  const list = SERVICES_DATA.filter((s) => {
    const matchCat = activeCategory === "all" || s.category === activeCategory;
    const matchAvail = !availableOnly || s.available;
    const matchSaved = !savedOnly || savedIds.includes(s.id);
    const catLabel = categoryMap[s.category]?.label || "";
    const matchQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.provider.toLowerCase().includes(q) ||
      s.desc.toLowerCase().includes(q) ||
      s.keywords.toLowerCase().includes(q) ||
      catLabel.toLowerCase().includes(q);
    return matchCat && matchAvail && matchSaved && matchQuery;
  });

  if (sortMode === "rating") list.sort((a, b) => b.rating - a.rating || b.bookings - a.bookings);
  else if (sortMode === "price-low") list.sort((a, b) => a.price - b.price);
  else if (sortMode === "price-high") list.sort((a, b) => b.price - a.price);
  else if (sortMode === "popular") list.sort((a, b) => b.bookings - a.bookings);

  return list;
}

// =========================================
// CARD BUILDER
// =========================================
function buildCardHTML(s) {
  const cat = categoryMap[s.category];
  const isSaved = savedIds.includes(s.id);
  return `
    <article class="service-card" data-id="${s.id}">
      <div>
        <div class="card-top">
          <div class="service-icon-box"><i class="fa-solid ${s.icon}"></i></div>
          <div class="card-top-right">
            <span class="rating-pill"><i class="fa-solid fa-star"></i> ${s.rating.toFixed(1)}</span>
            <button
              type="button"
              class="fav-btn ${isSaved ? "saved" : ""}"
              data-fav="${s.id}"
              title="${isSaved ? "Remove from saved" : "Save service"}"
              aria-label="Save ${s.name}"
            >
              <i class="${isSaved ? "fa-solid" : "fa-regular"} fa-heart"></i>
            </button>
          </div>
        </div>

        <span class="cat-micro">${cat ? cat.label : "Service"}</span>
        <h3>${s.name}</h3>
        <p class="provider-line">
          <i class="fa-solid fa-circle-check"></i> ${s.provider}
        </p>
        <p class="service-desc">${s.desc}</p>

        <div class="meta-row">
          <span class="meta-pill ${s.available ? "online" : ""}">
            <i class="fa-solid fa-clock"></i> ${s.available ? s.eta : "By slot"}
          </span>
          <span class="meta-pill"><i class="fa-solid fa-briefcase"></i> ${s.exp}</span>
          <span class="meta-pill"><i class="fa-solid fa-users"></i> ${s.bookings}</span>
        </div>
      </div>

      <div class="card-bottom">
        <div class="price-box">
          <small>Starts at</small>
          <strong>₹${s.price.toLocaleString("en-IN")}</strong>
        </div>
        <button type="button" class="book-btn" data-book="${s.id}">
          Book Now <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    </article>
  `;
}

// =========================================
// RENDER DIRECTORY (ALL GRID OR BY CATEGORY)
// =========================================
function renderDirectory() {
  const list = getFilteredServices();

  if (resultCount) {
    if (list.length === SERVICES_DATA.length && !searchQuery && !availableOnly && !savedOnly) {
      resultCount.textContent = `Showing all ${list.length} services & providers`;
    } else {
      resultCount.textContent = `Showing ${list.length} matching service${list.length === 1 ? "" : "s"}`;
    }
  }

  if (list.length === 0) {
    directoryContainer.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No matching services found</h3>
        <p>Try clearing your search or turning off active filters to see all ${SERVICES_DATA.length} providers.</p>
        <button type="button" class="btn" id="resetAllFiltersBtn">Show All Services</button>
      </div>
    `;
    document.getElementById("resetAllFiltersBtn")?.addEventListener("click", resetFilters);
    return;
  }

  if (viewMode === "grouped") {
    const groupsHTML = CATEGORIES.map((cat) => {
      const items = list.filter((s) => s.category === cat.id);
      if (items.length === 0) return "";
      return `
        <section class="category-group" id="cat-${cat.id}">
          <div class="category-header">
            <div class="category-title-wrap">
              <div class="cat-icon"><i class="fa-solid ${cat.icon}"></i></div>
              <h2>${cat.label}</h2>
            </div>
            <span class="category-badge">${items.length} Provider${items.length === 1 ? "" : "s"}</span>
          </div>
          <div class="services-grid">
            ${items.map(buildCardHTML).join("")}
          </div>
        </section>
      `;
    }).join("");
    directoryContainer.innerHTML = groupsHTML;
  } else {
    directoryContainer.innerHTML = `
      <div class="services-grid">
        ${list.map(buildCardHTML).join("")}
      </div>
    `;
  }

  bindCardEvents();
}

function bindCardEvents() {
  directoryContainer.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-fav]") || e.target.closest("[data-book]")) return;
      const id = Number(card.dataset.id);
      openDetailModal(id);
    });
  });

  directoryContainer.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.fav);
      toggleFavorite(id);
    });
  });

  directoryContainer.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.book);
      openBookingModal(id);
    });
  });
}

function toggleFavorite(id) {
  if (savedIds.includes(id)) {
    savedIds = savedIds.filter((x) => x !== id);
    showToast("Removed from saved services");
  } else {
    savedIds.push(id);
    showToast("Saved to your favorites");
  }
  localStorage.setItem("servsite_saved_services", JSON.stringify(savedIds));
  updateStats();
  renderDirectory();
}

function resetFilters() {
  activeCategory = "all";
  searchQuery = "";
  availableOnly = false;
  savedOnly = false;
  sortMode = "featured";
  if (searchInput) searchInput.value = "";
  if (heroSearchInput) heroSearchInput.value = "";
  if (sortSelect) sortSelect.value = "featured";
  clearSearchBtn?.classList.remove("visible");
  availableOnlyBtn?.classList.remove("active");
  savedOnlyBtn?.classList.remove("active");
  renderFilterChips();
  renderDirectory();
}

// =========================================
// SEARCH SYNC (Navbar + Hero)
// =========================================
function syncSearch(val) {
  searchQuery = val;
  if (searchInput && searchInput.value !== val) searchInput.value = val;
  if (heroSearchInput && heroSearchInput.value !== val) heroSearchInput.value = val;
  clearSearchBtn?.classList.toggle("visible", val.trim().length > 0);
  renderDirectory();
}

searchInput?.addEventListener("input", (e) => syncSearch(e.target.value));
heroSearchInput?.addEventListener("input", (e) => syncSearch(e.target.value));
clearSearchBtn?.addEventListener("click", () => {
  syncSearch("");
  heroSearchInput?.focus();
});

sortSelect?.addEventListener("change", (e) => {
  sortMode = e.target.value;
  renderDirectory();
});

availableOnlyBtn?.addEventListener("click", () => {
  availableOnly = !availableOnly;
  availableOnlyBtn.classList.toggle("active", availableOnly);
  renderDirectory();
});

savedOnlyBtn?.addEventListener("click", () => {
  savedOnly = !savedOnly;
  savedOnlyBtn.classList.toggle("active", savedOnly);
  renderDirectory();
});

function setViewMode(mode) {
  viewMode = mode;
  viewAllBtn?.classList.toggle("active", mode === "grid");
  viewCategoryBtn?.classList.toggle("active", mode === "grouped");
  renderDirectory();
}

viewAllBtn?.addEventListener("click", () => setViewMode("grid"));
viewCategoryBtn?.addEventListener("click", () => setViewMode("grouped"));

// =========================================
// PROVIDER QUICK VIEW MODAL
// =========================================
function openDetailModal(id) {
  const s = SERVICES_DATA.find((x) => x.id === id);
  if (!s || !detailModal || !detailContent) return;
  const cat = categoryMap[s.category];

  detailContent.innerHTML = `
    <div class="detail-head">
      <div class="detail-icon"><i class="fa-solid ${s.icon}"></i></div>
      <div>
        <span class="cat-micro">${cat ? cat.label : "Service"}</span>
        <h2>${s.name}</h2>
        <div class="detail-provider">
          <i class="fa-solid fa-circle-check"></i> ${s.provider} (Verified)
        </div>
      </div>
    </div>

    <p class="service-desc">${s.desc}</p>

    <div class="detail-grid">
      <div class="detail-stat"><strong>₹${s.price.toLocaleString("en-IN")}</strong><span>Starting Price</span></div>
      <div class="detail-stat"><strong>${s.rating.toFixed(1)} ★</strong><span>${s.bookings} bookings</span></div>
      <div class="detail-stat"><strong>${s.exp}</strong><span>Experience</span></div>
    </div>

    <h4 style="font-size:14px; color:#67f7d4; margin-top:8px;">What's Included</h4>
    <ul class="detail-tasks">
      ${s.tasks.map((t) => `<li><i class="fa-solid fa-check"></i> ${t}</li>`).join("")}
    </ul>

    <button type="button" class="btn submit-btn" id="detailBookNowBtn">
      <i class="fa-solid fa-calendar-check"></i> Book ${s.provider} Now
    </button>
  `;

  detailModal.classList.add("active");
  detailModal.setAttribute("aria-hidden", "false");

  document.getElementById("detailBookNowBtn")?.addEventListener("click", () => {
    closeDetail();
    openBookingModal(s.id);
  });
}

function closeDetail() {
  detailModal?.classList.remove("active");
  detailModal?.setAttribute("aria-hidden", "true");
}

closeDetailModal?.addEventListener("click", closeDetail);
detailModal?.addEventListener("click", (e) => {
  if (e.target === detailModal) closeDetail();
});

// =========================================
// BOOKING MODAL (index.html style + GPS + localStorage sync)
// =========================================
function openBookingModal(id) {
  const s = SERVICES_DATA.find((x) => x.id === id);
  if (!s || !bookingModal) return;
  selectedService = s;

  if (bookingTitle) bookingTitle.textContent = `Book ${s.name}`;
  if (bookingBadge) bookingBadge.textContent = `${s.provider} • From ₹${s.price}`;
  if (bookingSub) {
    bookingSub.textContent = `Enter your details & GPS address to confirm your request with ${s.provider}.`;
  }

  // Prefill from logged-in user if available
  const currentUser = JSON.parse(localStorage.getItem("servsite_current_user") || "null");
  const nameInput = document.getElementById("bookingName");
  const phoneInput = document.getElementById("bookingPhone");
  if (currentUser) {
    if (nameInput && !nameInput.value) nameInput.value = currentUser.name || "";
    if (phoneInput && !phoneInput.value && /^\d{10}$/.test(currentUser.phone || "")) {
      phoneInput.value = currentUser.phone;
    }
  }

  if (bookingDate && !bookingDate.value) {
    bookingDate.value = new Date().toISOString().split("T")[0];
  }

  bookingModal.classList.add("active");
  bookingModal.setAttribute("aria-hidden", "false");
}

function closeBooking() {
  bookingModal?.classList.remove("active");
  bookingModal?.setAttribute("aria-hidden", "true");
}

closeModal?.addEventListener("click", closeBooking);
closeModal?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") closeBooking();
});
bookingModal?.addEventListener("click", (e) => {
  if (e.target === bookingModal) closeBooking();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeBooking();
    closeDetail();
  }
});

// GPS Reverse Geocoding (Same OpenStreetMap Nominatim API as index.html)
gpsBtn?.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showToast("Geolocation is not supported by your browser.");
    return;
  }
  gpsBtn.classList.add("loading");
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
        );
        const data = await res.json();
        userLocation.value =
          data.display_name ||
          `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        showToast("Current location detected!");
      } catch {
        userLocation.value = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        showToast("Coordinates added to location.");
      } finally {
        gpsBtn.classList.remove("loading");
      }
    },
    () => {
      gpsBtn.classList.remove("loading");
      showToast("Location permission denied. Please enter manually.");
    }
  );
});

// Submit Booking & Sync with Customer Dashboard localStorage
bookingForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("bookingName").value.trim();
  const phone = document.getElementById("bookingPhone").value.trim();
  const location = document.getElementById("userLocation").value.trim();
  const problem = document.getElementById("problemDesc").value.trim();
  const date = bookingDate?.value || new Date().toISOString().split("T")[0];
  const slot = document.getElementById("bookingSlot")?.value || "As soon as possible";

  if (!/^[6-9]\d{9}$/.test(phone)) {
    showToast("Please enter a valid 10-digit Indian mobile number.");
    return;
  }

  const bookingRecord = {
    id: `SRV-${Date.now().toString().slice(-5)}`,
    service: selectedService ? selectedService.name : "Local Service",
    provider: selectedService ? selectedService.provider : "ServSite Verified Pro",
    category: selectedService ? (categoryMap[selectedService.category]?.label || "") : "",
    price: `₹${selectedService ? selectedService.price : 299}`,
    rating: selectedService && selectedService.rating ? Number(selectedService.rating).toFixed(1) : "4.8",
    customerName: name,
    phone,
    location,
    problem,
    date,
    slot,
    status: "in-progress",
    step: 1,
    createdAt: new Date().toISOString(),
  };

  const existing = JSON.parse(localStorage.getItem("servsite_customer_bookings") || "[]");
  existing.unshift(bookingRecord);
  localStorage.setItem("servsite_customer_bookings", JSON.stringify(existing));

  showToast(`Booking ${bookingRecord.id} confirmed! Hum jaldi aapse contact karenge.`);
  bookingForm.reset();
  closeBooking();
});

// =========================================
// INITIALIZE PAGE (Support ?search= & ?category=)
// =========================================
(function init() {
  const params = new URLSearchParams(window.location.search);
  const urlSearch = params.get("search");
  const urlCat = params.get("category");
  const urlView = params.get("view");

  if (urlCat && categoryMap[urlCat]) activeCategory = urlCat;
  if (urlView === "grouped") {
    viewMode = "grouped";
    viewAllBtn?.classList.remove("active");
    viewCategoryBtn?.classList.add("active");
  }

  updateStats();
  renderFilterChips();

  if (urlSearch) {
    syncSearch(urlSearch);
  } else {
    renderDirectory();
  }
})();
