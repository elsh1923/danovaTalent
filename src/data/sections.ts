import type { L } from "./homepage";

/* Content for the motion-driven homepage sections. Arabic copy lives in ar.json, keyed by `en`. */

const ph = (name: string) => `/images/photos/${name}.jpg`;

/* ───────────── Shared UI strings ───────────── */
export const ui = {
  scroll: { en: "Scroll to discover", am: "ለማየት ወደ ታች ይሸብልሉ" } satisfies L,
  skipIntro: { en: "Skip intro", am: "መግቢያውን ዝለል" } satisfies L,
  previous: { en: "Previous", am: "ቀዳሚ" } satisfies L,
  next: { en: "Next", am: "ቀጣይ" } satisfies L,
  stage: { en: "Stage", am: "ደረጃ" } satisfies L,
  of: { en: "of", am: "ከ" } satisfies L,
  goToSlide: { en: "Go to slide", am: "ወደ ስላይድ ሂድ" } satisfies L,
  allSectors: { en: "All sectors", am: "ሁሉም ዘርፎች" } satisfies L,
  allProgrammes: { en: "All programmes", am: "ሁሉም ፕሮግራሞች" } satisfies L,
  selected: { en: "Selected", am: "ተመርጧል" } satisfies L,
};

/* ───────────── Hero ───────────── */
export const hero = {
  intent: [
    { key: "seeker", label: { en: "Find Verified Jobs Abroad & Locally", am: "የተረጋገጡ ሥራዎችን በውጭና በሀገር ውስጥ ያግኙ" } satisfies L },
    { key: "employer", label: { en: "Hire Vetted Ethiopian Talent", am: "የተመረመሩ ኢትዮጵያውያን ባለሙያዎችን ይቅጠሩ" } satisfies L },
  ],
  content: {
    seeker: {
      eyebrow: { en: "For Job Seekers & Trainees", am: "ለሥራ ፈላጊዎችና ሠልጣኞች" } satisfies L,
      lines: [
        { text: { en: "Verified careers,", am: "የተረጋገጡ ሥራዎች፣" } satisfies L, accent: false },
        { text: { en: "abroad and at home.", am: "በውጭም በሀገር ውስጥም።" } satisfies L, accent: true },
      ],
      sub: {
        en: "Register, train, certify and deploy with a licensed agency. No placement fees for overseas workers, and support from your first assessment to your arrival.",
        am: "በፈቃድ ካለው ኤጀንሲ ጋር ይመዝገቡ፣ ይሰልጥኑ፣ ሰርተፊኬት ያግኙ እና ይሰማሩ። ለውጭ አገር ሠራተኞች የምደባ ክፍያ የለም፤ ከመጀመሪያ ግምገማ እስከ መድረሻዎ ድረስ ድጋፍ እናደርጋለን።",
      } satisfies L,
    },
    employer: {
      eyebrow: { en: "For Employers & Partner Agencies", am: "ለአሠሪዎችና ለአጋር ኤጀንሲዎች" } satisfies L,
      lines: [
        { text: { en: "Vetted Ethiopian talent,", am: "የተመረመሩ ኢትዮጵያውያን ባለሙያዎች፣" } satisfies L, accent: false },
        { text: { en: "ready to deploy.", am: "ለሥምሪት ዝግጁ።" } satisfies L, accent: true },
      ],
      sub: {
        en: "Every candidate is background-checked, trade-tested, medically cleared and document-attested before mobilisation, for domestic companies and foreign employers alike.",
        am: "እያንዳንዱ እጩ ከመሰማራቱ በፊት ማንነቱ ተጣርቶ፣ የሙያ ፈተና ወስዶ፣ የጤና ምርመራ አልፎ እና ሰነዶቹ ተረጋግጠው ይቀርባል፤ ለሀገር ውስጥም ሆነ ለውጭ አሠሪዎች።",
      } satisfies L,
    },
  },
  tabs: [
    { key: "jobs", label: { en: "Search Jobs", am: "ሥራ ፈልግ" } satisfies L },
    { key: "courses", label: { en: "Search Courses", am: "ሥልጠና ፈልግ" } satisfies L },
  ],
  keyword: {
    jobs: { en: "Job title or keyword", am: "የሥራ መደብ ወይም ቁልፍ ቃል" } satisfies L,
    courses: { en: "Course or certification", am: "ሥልጠና ወይም ሰርተፊኬት" } satisfies L,
  },
  keywordLabel: { en: "Keyword", am: "ቁልፍ ቃል" } satisfies L,
  sectorLabel: { en: "Sector", am: "ዘርፍ" } satisfies L,
  destinationLabel: { en: "Destination", am: "መድረሻ ሀገር" } satisfies L,
  programmeLabel: { en: "Programme", am: "ፕሮግራም" } satisfies L,
  search: { en: "Search", am: "ፈልግ" } satisfies L,
  upload: { en: "Upload CV", am: "ሲቪ ይጫኑ" } satisfies L,
  uploadHint: { en: "PDF or Word · drag & drop", am: "PDF ወይም Word · ጎትተው ይጣሉ" } satisfies L,
  popular: { en: "Popular", am: "ተፈላጊ" } satisfies L,
  trust: { en: "Licensed agency · Zero placement fees abroad", am: "ፈቃድ ያለው ኤጀንሲ · በውጭ ሀገር ዜሮ የምደባ ክፍያ" } satisfies L,
  image: ph("hero"),
  imageAlt: { en: "Danova consultants reviewing candidate profiles together", am: "የዳኖቫ አማካሪዎች የእጩዎችን መገለጫ በጋራ ሲገመግሙ" } satisfies L,
  image2: ph("hero-2"),
  image2Alt: { en: "A trainee smiling during an assessment session", am: "አንዲት ሠልጣኝ በግምገማ ወቅት ፈገግ ስትል" } satisfies L,
  badges: [
    { title: { en: "Licensed agency", am: "ፈቃድ ያለው ኤጀንሲ" } satisfies L, text: { en: "Ministry of Labor & Skills compliant", am: "የሠራተኛና ክህሎት ሚኒስቴር ደንብን የሚያከብር" } satisfies L },
    { title: { en: "Zero placement fees", am: "ዜሮ የምደባ ክፍያ" } satisfies L, text: { en: "For overseas workers", am: "ለውጭ አገር ሠራተኞች" } satisfies L },
  ],
};

/* ───────────── Shared taxonomies ───────────── */
export type IndustryKey = "hospitality" | "caregiving" | "construction" | "corporate" | "domestic";
export type DestinationKey = "all" | "ethiopia" | "uae" | "saudi" | "qatar" | "other";
export type ProgrammeKey = "tvet" | "hospitality" | "languages" | "digital" | "leadership" | "predeparture";

export const destinations: { key: DestinationKey; label: L }[] = [
  { key: "all", label: { en: "All destinations", am: "ሁሉም መድረሻዎች" } },
  { key: "ethiopia", label: { en: "Ethiopia", am: "ኢትዮጵያ" } },
  { key: "uae", label: { en: "UAE", am: "ዩናይትድ አረብ ኤሚሬትስ" } },
  { key: "saudi", label: { en: "Saudi Arabia", am: "ሳዑዲ አረቢያ" } },
  { key: "qatar", label: { en: "Qatar", am: "ኳታር" } },
  { key: "other", label: { en: "Other international", am: "ሌሎች ዓለም አቀፍ" } },
];

/* ───────────── D. Storytelling ───────────── */
export const story = {
  eyebrow: { en: "The Danova Journey", am: "የዳኖቫ ጉዞ" } satisfies L,
  oldLabel: { en: "The old model", am: "የቆየው አሠራር" } satisfies L,
  oldSteps: [
    { en: "CV", am: "ሲቪ" },
    { en: "Visa", am: "ቪዛ" },
    { en: "Ticket", am: "ትኬት" },
  ] satisfies L[],
  oldCaption: { en: "Then silence. For too many workers, that was the whole service.", am: "ከዚያም ዝምታ። ለብዙ ሠራተኞች አገልግሎቱ ያ ብቻ ነበር።" } satisfies L,
  newLabel: { en: "The Danova model", am: "የዳኖቫ አሠራር" } satisfies L,
  heading: { en: "Talent Development Is More Than Finding a Job.", am: "የሰው ኃይል ልማት ሥራ ከማግኘት በላይ ነው።" } satisfies L,
  lead: {
    en: "We stay with each person from first assessment to life after arrival, so employers receive people who are ready and workers are never on their own.",
    am: "ከመጀመሪያው ግምገማ እስከ ከደረሱ በኋላ ያለው ሕይወት ድረስ ከእያንዳንዱ ሰው ጋር እንቆያለን፤ አሠሪዎች ዝግጁ ሰዎችን ይቀበላሉ፣ ሠራተኞችም ብቻቸውን አይቀሩም።",
  } satisfies L,
  stages: [
    {
      title: { en: "Register & Assess", am: "ይመዝገቡ እና ይገምገሙ" },
      text: { en: "Create a profile, upload documents securely and book a skills or psychometric assessment.", am: "መገለጫ ይፍጠሩ፣ ሰነዶችዎን በደኅንነት ይጫኑ፣ የክህሎት ወይም የሥነ ልቦና ግምገማ ቀጠሮ ይያዙ።" },
      points: [{ en: "Digital CV and secure document upload", am: "ዲጂታል ሲቪና ደኅንነቱ የተጠበቀ የሰነድ ጭነት" }, { en: "Skills and psychometric testing", am: "የክህሎትና የሥነ ልቦና ፈተና" }],
      image: ph("story-1"),
      alt: { en: "A Danova advisor talking through a candidate's goals", am: "የዳኖቫ አማካሪ ከእጩ ጋር ስለ ግቦቹ ሲወያይ" },
    },
    {
      title: { en: "Train & Certify", am: "ይሰልጥኑ እና ሰርተፊኬት ያግኙ" },
      text: { en: "Join a TVET, language or pre-departure cohort and earn a certificate employers and embassies can verify online.", am: "የቴክኒክ፣ የቋንቋ ወይም የቅድመ ጉዞ ሥልጠና ይቀላቀሉ፤ አሠሪዎችና ኤምባሲዎች በኦንላይን ሊያረጋግጡት የሚችሉ ሰርተፊኬት ያግኙ።" },
      points: [{ en: "Practical, trade-specific training", am: "ተግባራዊና ሙያ ተኮር ሥልጠና" }, { en: "Serial-numbered certificates", am: "ተከታታይ ቁጥር ያላቸው ሰርተፊኬቶች" }],
      image: ph("story-2"),
      alt: { en: "A training cohort in a Danova classroom session", am: "የሠልጣኞች ቡድን በዳኖቫ የመማሪያ ክፍለ ጊዜ" },
    },
    {
      title: { en: "Match & Contract", am: "ተዛምደው ውል ይፈርሙ" },
      text: { en: "We match you with a verified employer, arrange interviews and review every contract clause with you before you sign.", am: "ከተረጋገጠ አሠሪ ጋር እናዛምድዎታለን፣ ቃለ መጠይቅ እናመቻቻለን፤ ከመፈረምዎ በፊት እያንዳንዱን የውል አንቀጽ አብረን እንገመግማለን።" },
      points: [{ en: "Verified employers only", am: "የተረጋገጡ አሠሪዎች ብቻ" }, { en: "Contract review in your language", am: "በቋንቋዎ የውል ግምገማ" }],
      image: ph("story-3"),
      alt: { en: "A candidate and employer shaking hands after agreeing a contract", am: "እጩና አሠሪ ውል ከተስማሙ በኋላ ሲጨባበጡ" },
    },
    {
      title: { en: "Deploy & Support", am: "ይሰማሩ እና ድጋፍ ያግኙ" },
      text: { en: "Track your visa and travel in real time, with emergency contacts abroad and reintegration support when you return.", am: "የቪዛና የጉዞ ሁኔታዎን በቀጥታ ይከታተሉ፤ በውጭ የአስቸኳይ ጊዜ ግንኙነትና ሲመለሱ መልሶ የማቋቋም ድጋፍ ያገኛሉ።" },
      points: [{ en: "Real-time deployment tracker", am: "የቀጥታ የሥምሪት መከታተያ" }, { en: "Welfare and return support", am: "የደኅንነትና የመመለሻ ድጋፍ" }],
      image: ph("story-4"),
      alt: { en: "A Danova worker at the airport on the way to a new role", am: "አንዲት የዳኖቫ ሠራተኛ ወደ አዲስ ሥራ ስትጓዝ በአውሮፕላን ማረፊያ" },
    },
  ] as { title: L; text: L; points: L[]; image: string; alt: L }[],
};

/* ───────────── E. Solution explorer ───────────── */
export interface Solution {
  key: string;
  tab: L;
  title: L;
  desc: L;
  services: { title: L; text: L }[];
  cta: L;
  href: string;
  image: string;
  alt: L;
}
export const solutions = {
  eyebrow: { en: "Our Solutions", am: "መፍትሔዎቻችን" } satisfies L,
  heading: { en: "Discover What Danova Can Do for You.", am: "ዳኖቫ ምን ሊያደርግልዎ እንደሚችል ይወቁ።" } satisfies L,
  lead: { en: "Four connected divisions, one licensed company and one record for every candidate.", am: "አራት ተያያዥ ክፍሎች፣ አንድ ፈቃድ ያለው ድርጅት፣ ለእያንዳንዱ እጩ አንድ መዝገብ።" } satisfies L,
  items: [
    {
      key: "employment",
      tab: { en: "Employment Solutions", am: "የቅጥር መፍትሔዎች" },
      title: { en: "Place verified talent, at home and abroad.", am: "የተረጋገጡ ባለሙያዎችን በሀገር ውስጥና በውጭ ይመድቡ።" },
      desc: { en: "Licensed foreign and domestic recruitment, from a single hire to a full batch deployment.", am: "ፈቃድ ያለው የውጭና የሀገር ውስጥ ቅጥር፣ ከአንድ ሰው እስከ ሙሉ የቡድን ሥምሪት።" },
      services: [
        { title: { en: "Overseas placement", am: "የውጭ አገር ምደባ" }, text: { en: "UAE, Saudi Arabia, Qatar and beyond", am: "ዩኤኢ፣ ሳዑዲ አረቢያ፣ ኳታርና ሌሎች" } },
        { title: { en: "Local placement", am: "የሀገር ውስጥ ምደባ" }, text: { en: "Permanent and contract roles across Ethiopia", am: "በመላው ኢትዮጵያ ቋሚና የኮንትራት ሥራዎች" } },
        { title: { en: "Manpower requests", am: "የሰው ኃይል ጥያቄዎች" }, text: { en: "Headcount, trades and timelines in one brief", am: "ብዛት፣ ሙያና የጊዜ ሰሌዳ በአንድ ማብራሪያ" } },
        { title: { en: "Vetting & attestation", am: "ማጣራትና ማረጋገጫ" }, text: { en: "Background, trade, medical and document checks", am: "የማንነት፣ የሙያ፣ የጤናና የሰነድ ማጣራት" } },
      ],
      cta: { en: "Explore Employment Solutions", am: "የቅጥር መፍትሔዎችን ይመልከቱ" },
      href: "#industries",
      image: ph("sol-employment"),
      alt: { en: "Danova representatives meeting employer partners", am: "የዳኖቫ ተወካዮች ከአሠሪ አጋሮች ጋር ሲገናኙ" },
    },
    {
      key: "academy",
      tab: { en: "Training Academy", am: "የሥልጠና አካዳሚ" },
      title: { en: "Skills that travel with the person.", am: "ከሰውየው ጋር የሚጓዝ ክህሎት።" },
      desc: { en: "Short-term technical education and mandatory pre-departure orientation, on campus or through our LMS.", am: "የአጭር ጊዜ ቴክኒክ ትምህርትና የግዴታ ቅድመ ጉዞ ኦሬንቴሽን፣ በግቢ ወይም በLMS።" },
      services: [
        { title: { en: "TVET programmes", am: "የቴክኒክና ሙያ ፕሮግራሞች" }, text: { en: "Trade skills assessed against real job tasks", am: "በእውነተኛ የሥራ ተግባራት የሚለኩ የሙያ ክህሎቶች" } },
        { title: { en: "Hospitality & caregiving", am: "መስተንግዶና እንክብካቤ" }, text: { en: "Service standards for hotels, homes and clinics", am: "ለሆቴሎች፣ ለቤቶችና ለክሊኒኮች የአገልግሎት ደረጃ" } },
        { title: { en: "Arabic & English", am: "አረብኛና እንግሊዝኛ" }, text: { en: "Workplace language for the destination", am: "ለመድረሻ ሀገሩ የሥራ ቦታ ቋንቋ" } },
        { title: { en: "Pre-departure orientation", am: "ቅድመ ጉዞ ኦሬንቴሽን" }, text: { en: "Rights, culture, contracts and safety", am: "መብቶች፣ ባህል፣ ውሎችና ደኅንነት" } },
      ],
      cta: { en: "Explore the Academy", am: "አካዳሚውን ይመልከቱ" },
      href: "#academy",
      image: ph("sol-academy"),
      alt: { en: "Trainees working together during an academy session", am: "ሠልጣኞች በአካዳሚ ክፍለ ጊዜ በጋራ ሲሠሩ" },
    },
    {
      key: "digital",
      tab: { en: "Digital Platforms & Software", am: "ዲጂታል መድረኮችና ሶፍትዌር" },
      title: { en: "Software that runs the workforce.", am: "የሰው ኃይልን የሚያስተዳድር ሶፍትዌር።" },
      desc: { en: "Platforms built in-house for HR teams, recruiters, training providers and service businesses.", am: "ለሰው ሀብት ቡድኖች፣ ለቀጣሪዎች፣ ለሥልጠና ሰጪዎችና ለአገልግሎት ድርጅቶች በራሳችን የተገነቡ መድረኮች።" },
      services: [
        { title: { en: "HRIS & payroll", am: "HRIS እና ደመወዝ" }, text: { en: "Employee records, payroll and benefits", am: "የሠራተኛ መዝገብ፣ ደመወዝና ጥቅማ ጥቅም" } },
        { title: { en: "Applicant tracking (ATS)", am: "የአመልካች ክትትል (ATS)" }, text: { en: "From job post to signed contract", am: "ከሥራ ማስታወቂያ እስከ የተፈረመ ውል" } },
        { title: { en: "Talent pool registry", am: "የእጩ ክምችት መዝገብ" }, text: { en: "Searchable, verified candidate profiles", am: "ሊፈለጉ የሚችሉ የተረጋገጡ የእጩ መገለጫዎች" } },
        { title: { en: "Booking & e-commerce portals", am: "የቦታ ማስያዣና ኢ-ኮሜርስ መድረኮች" }, text: { en: "Hotel, event, transport and car rental", am: "ሆቴል፣ ዝግጅት፣ ትራንስፖርትና የመኪና ኪራይ" } },
      ],
      cta: { en: "Request a Demo", am: "ማሳያ ይጠይቁ" },
      href: "#contact",
      image: ph("sol-digital"),
      alt: { en: "Danova engineers building workforce software", am: "የዳኖቫ መሐንዲሶች የሰው ኃይል ሶፍትዌር ሲገነቡ" },
    },
    {
      key: "consult",
      tab: { en: "Management Consultancy & Documentation", am: "የማኔጅመንት ማማከርና የሰነድ አገልግሎት" },
      title: { en: "Advice and paperwork, handled properly.", am: "ምክርና ሰነዶች፣ በአግባቡ የተያዙ።" },
      desc: { en: "Organisational advisory for growing businesses, plus document translation, authentication and attestation.", am: "ለሚያድጉ ድርጅቶች የአደረጃጀት ምክር፣ እንዲሁም የሰነድ ትርጉም፣ ማረጋገጫና ምስክርነት።" },
      services: [
        { title: { en: "HR & KPI organisational design", am: "የሰው ሀብትና KPI አደረጃጀት" }, text: { en: "Structures, grading and performance measures", am: "መዋቅር፣ የደረጃ አወጣጥና የአፈጻጸም መለኪያ" } },
        { title: { en: "Feasibility studies & business plans", am: "የአዋጭነት ጥናትና ቢዝነስ ፕላን" }, text: { en: "Investor-ready analysis and plans", am: "ለባለሀብቶች ዝግጁ ትንተናና ዕቅድ" } },
        { title: { en: "Investment linkage", am: "የኢንቨስትመንት ትስስር" }, text: { en: "Connecting projects with partners", am: "ፕሮጀክቶችን ከአጋሮች ጋር ማገናኘት" } },
        { title: { en: "Translation & attestation", am: "ትርጉምና ማረጋገጫ" }, text: { en: "Authenticated documents for embassies", am: "ለኤምባሲዎች የተረጋገጡ ሰነዶች" } },
      ],
      cta: { en: "Speak to an Advisor", am: "አማካሪ ያነጋግሩ" },
      href: "#contact",
      image: ph("sol-consult"),
      alt: { en: "A Danova advisor in a strategy meeting with a client", am: "የዳኖቫ አማካሪ ከደንበኛ ጋር በስትራቴጂ ስብሰባ" },
    },
  ] as Solution[],
};

/* ───────────── F. Industry explorer ───────────── */
export const industries = {
  eyebrow: { en: "Industries", am: "ዘርፎች" } satisfies L,
  heading: { en: "Explore Opportunities by Industry", am: "ዕድሎችን በዘርፍ ይመልከቱ" } satisfies L,
  lead: { en: "Choose a sector to see what the work involves, the roles we recruit for and the openings published right now.", am: "ሥራው ምን እንደሚያካትት፣ የምንቀጥርባቸውን መደቦችና አሁን የታተሙ ክፍት ቦታዎችን ለማየት ዘርፍ ይምረጡ።" } satisfies L,
  rolesTitle: { en: "Roles we recruit for", am: "የምንቀጥርባቸው መደቦች" } satisfies L,
  openingsTitle: { en: "Current openings", am: "አሁን ያሉ ክፍት ቦታዎች" } satisfies L,
  destinationLabel: { en: "Filter by destination", am: "በመድረሻ አጣራ" } satisfies L,
  loading: { en: "Loading openings…", am: "ክፍት ቦታዎች እየተጫኑ ነው…" } satisfies L,
  empty: { en: "No openings are published for this sector and destination right now.", am: "ለዚህ ዘርፍና መድረሻ አሁን የታተመ ክፍት ቦታ የለም።" } satisfies L,
  emptyHint: { en: "Register your CV and we will contact you when a matching vacancy opens.", am: "ሲቪዎን ያስመዝግቡ፤ ተዛማጅ ክፍት ቦታ ሲኖር እናገኝዎታለን።" } satisfies L,
  error: { en: "We couldn't load openings. Please try again.", am: "ክፍት ቦታዎችን መጫን አልቻልንም። እባክዎ እንደገና ይሞክሩ።" } satisfies L,
  retry: { en: "Try again", am: "እንደገና ይሞክሩ" } satisfies L,
  explore: { en: "Explore Opportunities", am: "ዕድሎችን ይመልከቱ" } satisfies L,
  register: { en: "Register your CV", am: "ሲቪዎን ያስመዝግቡ" } satisfies L,
  apply: { en: "Apply", am: "ያመልክቱ" } satisfies L,
  items: [
    {
      key: "hospitality",
      label: { en: "Hospitality", am: "ሆቴልና መስተንግዶ" },
      desc: { en: "Hotels, resorts and restaurants that run on consistent service. Candidates are trained to international housekeeping, food service and guest-relations standards.", am: "ወጥ በሆነ አገልግሎት የሚሠሩ ሆቴሎች፣ ሪዞርቶችና ምግብ ቤቶች። እጩዎች በዓለም አቀፍ የቤት አያያዝ፣ የምግብ አገልግሎትና የእንግዳ አቀባበል ደረጃ ይሰለጥናሉ።" },
      roles: [{ en: "Housekeeping attendant", am: "የቤት አያያዝ ሠራተኛ" }, { en: "Waiter / waitress", am: "አስተናጋጅ" }, { en: "Front office receptionist", am: "የመቀበያ ክፍል ሠራተኛ" }, { en: "Commis chef", am: "ረዳት ምግብ አብሳይ" }],
      image: ph("ind-hospitality"),
      alt: { en: "A housekeeper preparing a hotel room", am: "የሆቴል ክፍል የምታዘጋጅ ሠራተኛ" },
    },
    {
      key: "caregiving",
      label: { en: "Caregiving / Healthcare", am: "እንክብካቤ / ጤና" },
      desc: { en: "Patient, trained carers for elderly people, families and clinics, prepared in hygiene, first aid and respectful personal care.", am: "ለአረጋውያን፣ ለቤተሰቦችና ለክሊኒኮች ትዕግሥተኛና የሰለጠኑ ተንከባካቢዎች፤ በንጽሕና፣ በመጀመሪያ ዕርዳታና በአክብሮት የግል እንክብካቤ የተዘጋጁ።" },
      roles: [{ en: "Home care assistant", am: "የቤት ውስጥ እንክብካቤ ረዳት" }, { en: "Elderly caregiver", am: "የአረጋውያን ተንከባካቢ" }, { en: "Nursing aide", am: "የነርስ ረዳት" }, { en: "Babysitter / nanny", am: "የሕፃናት ሞግዚት" }],
      image: ph("ind-caregiving"),
      alt: { en: "A caregiver sitting with an elderly person", am: "ተንከባካቢ ከአረጋዊ ሰው ጋር ተቀምጦ" },
    },
    {
      key: "construction",
      label: { en: "Construction / Technical", am: "ግንባታ / ቴክኒክ" },
      desc: { en: "Skilled trades for building, energy and facilities projects. Every candidate passes a practical trade test before shortlisting.", am: "ለግንባታ፣ ለኢነርጂና ለተቋማት ፕሮጀክቶች የሰለጠኑ ሙያተኞች። እያንዳንዱ እጩ ከመመረጡ በፊት የተግባር የሙያ ፈተና ያልፋል።" },
      roles: [{ en: "Electrician", am: "ኤሌክትሪሻን" }, { en: "Plumber", am: "የቧንቧ ሠራተኛ" }, { en: "Mason / tiler", am: "ግንበኛ / ሰድር ነጣፊ" }, { en: "Welder", am: "በያጅ" }],
      image: ph("ind-construction"),
      alt: { en: "An electrician working on a building installation", am: "ኤሌክትሪሻን በሕንፃ ዝርጋታ ላይ ሲሠራ" },
    },
    {
      key: "corporate",
      label: { en: "Corporate / IT", am: "ኮርፖሬት / አይቲ" },
      desc: { en: "Professional and technology roles for Ethiopian and international organisations, screened for skills, references and fit.", am: "ለኢትዮጵያና ለዓለም አቀፍ ድርጅቶች የሙያና የቴክኖሎጂ መደቦች፤ በክህሎት፣ በማጣቀሻና በተስማሚነት የተጣሩ።" },
      roles: [{ en: "Software developer", am: "ሶፍትዌር አልሚ" }, { en: "Accountant", am: "የሂሳብ ባለሙያ" }, { en: "Administrative officer", am: "የአስተዳደር ባለሙያ" }, { en: "Customer service agent", am: "የደንበኞች አገልግሎት ሠራተኛ" }],
      image: ph("ind-corporate"),
      alt: { en: "A developer working at a computer", am: "አልሚ በኮምፒውተር ላይ ሲሠራ" },
    },
    {
      key: "domestic",
      label: { en: "Domestic Services", am: "የቤት ውስጥ አገልግሎት" },
      desc: { en: "Household roles placed with verified families under clear contracts, with pre-departure training and welfare support abroad.", am: "ግልጽ በሆነ ውል ከተረጋገጡ ቤተሰቦች ጋር የሚመደቡ የቤት ውስጥ ሥራዎች፤ ከቅድመ ጉዞ ሥልጠናና በውጭ ከደኅንነት ድጋፍ ጋር።" },
      roles: [{ en: "Housemaid", am: "የቤት ሠራተኛ" }, { en: "Family cook", am: "የቤተሰብ ምግብ አብሳይ" }, { en: "Family driver", am: "የቤተሰብ ሾፌር" }, { en: "Cleaner", am: "የጽዳት ሠራተኛ" }],
      image: ph("ind-domestic"),
      alt: { en: "A housekeeping trolley in a residence corridor", am: "በመኖሪያ ኮሪደር ውስጥ የጽዳት ጋሪ" },
    },
  ] as { key: IndustryKey; label: L; desc: L; roles: L[]; image: string; alt: L }[],
};

/* ───────────── K. Training academy ───────────── */
export const academy = {
  eyebrow: { en: "Danova Training Academy", am: "ዳኖቫ የሥልጠና አካዳሚ" } satisfies L,
  heading: { en: "Programmes built for the job, not just the certificate.", am: "ለሰርተፊኬት ብቻ ሳይሆን ለሥራው የተዘጋጁ ፕሮግራሞች።" } satisfies L,
  modulesTitle: { en: "What you will learn", am: "የሚማሩት" } satisfies L,
  formatLabel: { en: "Format", am: "አቀራረብ" } satisfies L,
  certLabel: { en: "Certification", am: "ማረጋገጫ" } satisfies L,
  certValue: { en: "Danova certificate, verifiable online by serial number", am: "በተከታታይ ቁጥር በኦንላይን የሚረጋገጥ የዳኖቫ ሰርተፊኬት" } satisfies L,
  intake: { en: "Intakes run throughout the year. Register your interest and admissions will confirm the next start date.", am: "ምዝገባ ዓመቱን ሙሉ ይካሄዳል። ፍላጎትዎን ያስመዝግቡ፤ የምዝገባ ክፍሉ ቀጣዩን የመጀመሪያ ቀን ያሳውቅዎታል።" } satisfies L,
  register: { en: "Register Interest", am: "ፍላጎትዎን ያስመዝግቡ" } satisfies L,
  form: {
    name: { en: "Full name", am: "ሙሉ ስም" } satisfies L,
    phone: { en: "Phone or WhatsApp", am: "ስልክ ወይም ዋትሳፕ" } satisfies L,
    submit: { en: "Send", am: "ላክ" } satisfies L,
    sending: { en: "Sending…", am: "በመላክ ላይ…" } satisfies L,
    cancel: { en: "Cancel", am: "ሰርዝ" } satisfies L,
    success: { en: "Thank you. Your interest has been recorded.", am: "እናመሰግናለን። ፍላጎትዎ ተመዝግቧል።" } satisfies L,
    privacy: { en: "We use these details only to contact you about this programme.", am: "እነዚህን መረጃዎች ስለዚህ ፕሮግራም እርስዎን ለማግኘት ብቻ እንጠቀማለን።" } satisfies L,
    demo: { en: "Demo: this form is not yet connected to the admissions system.", am: "ማሳያ፦ ይህ ቅጽ ገና ከምዝገባ ሥርዓቱ ጋር አልተገናኘም።" } satisfies L,
    nameError: { en: "Please enter your name.", am: "እባክዎ ስምዎን ያስገቡ።" } satisfies L,
    phoneError: { en: "Please enter a valid phone number.", am: "እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ።" } satisfies L,
    failed: { en: "Something went wrong. Please try again.", am: "ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።" } satisfies L,
  },
  programmes: [
    {
      key: "tvet", label: { en: "TVET", am: "ቴክኒክና ሙያ" },
      title: { en: "Technical & Vocational Skills", am: "የቴክኒክና ሙያ ክህሎቶች" },
      desc: { en: "Hands-on trade training for electrical, plumbing, construction and facilities work, assessed on real tasks.", am: "ለኤሌክትሪክ፣ ለቧንቧ፣ ለግንባታና ለተቋማት ሥራ በተግባር የሚሰጥ የሙያ ሥልጠና፤ በእውነተኛ ተግባራት የሚለካ።" },
      modules: [{ en: "Workplace safety", am: "የሥራ ቦታ ደኅንነት" }, { en: "Tools and materials", am: "መሣሪያዎችና ቁሳቁሶች" }, { en: "Practical trade test preparation", am: "የተግባር ሙያ ፈተና ዝግጅት" }, { en: "Reading drawings and specifications", am: "ንድፎችንና ዝርዝሮችን ማንበብ" }],
      format: { en: "Workshop-based, Addis Ababa campus", am: "በዎርክሾፕ፣ አዲስ አበባ ግቢ" },
      image: ph("course-tvet"), alt: { en: "A technician in training at an electrical panel", am: "ሠልጣኝ ቴክኒሻን በኤሌክትሪክ ፓነል ላይ" },
    },
    {
      key: "hospitality", label: { en: "Hospitality & Caregiving", am: "መስተንግዶና እንክብካቤ" },
      title: { en: "Hospitality & Caregiving", am: "መስተንግዶና እንክብካቤ" },
      desc: { en: "Service standards for hotels, homes and clinics, from housekeeping and food service to elderly and child care.", am: "ከቤት አያያዝና ምግብ አገልግሎት እስከ የአረጋውያንና የሕፃናት እንክብካቤ ለሆቴሎች፣ ለቤቶችና ለክሊኒኮች የአገልግሎት ደረጃዎች።" },
      modules: [{ en: "Housekeeping standards", am: "የቤት አያያዝ ደረጃዎች" }, { en: "Food hygiene and service", am: "የምግብ ንጽሕናና አገልግሎት" }, { en: "Personal care and first aid", am: "የግል እንክብካቤና የመጀመሪያ ዕርዳታ" }, { en: "Guest and family communication", am: "ከእንግዶችና ከቤተሰብ ጋር መግባባት" }],
      format: { en: "Practical labs and classroom", am: "የተግባር ላብራቶሪና የክፍል ውስጥ" },
      image: ph("course-hospitality"), alt: { en: "A hospitality trainee carrying fresh linen at a resort", am: "የመስተንግዶ ሠልጣኝ በሪዞርት አዲስ ፎጣ ሲይዝ" },
    },
    {
      key: "languages", label: { en: "Arabic & English", am: "አረብኛና እንግሊዝኛ" },
      title: { en: "Foreign Languages", am: "የውጭ ቋንቋዎች" },
      desc: { en: "Practical Arabic and English for the workplace and daily life in the destination country.", am: "ለሥራ ቦታና በመድረሻ ሀገር ለዕለት ተዕለት ሕይወት ተግባራዊ አረብኛና እንግሊዝኛ።" },
      modules: [{ en: "Everyday conversation", am: "የዕለት ተዕለት ንግግር" }, { en: "Workplace vocabulary", am: "የሥራ ቦታ ቃላት" }, { en: "Reading instructions and signs", am: "መመሪያዎችንና ምልክቶችን ማንበብ" }, { en: "Speaking with confidence", am: "በራስ መተማመን መናገር" }],
      format: { en: "Classroom or online (LMS)", am: "በክፍል ወይም በኦንላይን (LMS)" },
      image: ph("course-languages"), alt: { en: "Two trainees practising conversation", am: "ሁለት ሠልጣኞች ንግግር ሲለማመዱ" },
    },
    {
      key: "digital", label: { en: "Digital Literacy", am: "ዲጂታል ክህሎት" },
      title: { en: "Digital Literacy", am: "ዲጂታል ክህሎት" },
      desc: { en: "Confident everyday use of computers, smartphones, email and online services, including staying safe online.", am: "ኮምፒውተር፣ ስማርት ስልክ፣ ኢሜይልና የኦንላይን አገልግሎቶችን በራስ መተማመን መጠቀም፤ በኦንላይን ደኅንነትን መጠበቅን ጨምሮ።" },
      modules: [{ en: "Computer and smartphone basics", am: "የኮምፒውተርና የስማርት ስልክ መሠረታዊ ነገሮች" }, { en: "Email and documents", am: "ኢሜይልና ሰነዶች" }, { en: "Online forms and services", am: "የኦንላይን ቅጾችና አገልግሎቶች" }, { en: "Online safety", am: "የኦንላይን ደኅንነት" }],
      format: { en: "Computer lab or online (LMS)", am: "የኮምፒውተር ላብ ወይም ኦንላይን (LMS)" },
      image: ph("course-digital"), alt: { en: "A trainee working on a laptop", am: "ሠልጣኝ በላፕቶፕ ላይ ስትሠራ" },
    },
    {
      key: "leadership", label: { en: "Leadership & Entrepreneurship", am: "አመራርና ሥራ ፈጠራ" },
      title: { en: "Leadership & Entrepreneurship", am: "አመራርና ሥራ ፈጠራ" },
      desc: { en: "For supervisors, team leaders and returnees starting a business: leading people, planning and managing money.", am: "ለተቆጣጣሪዎች፣ ለቡድን መሪዎችና ሥራ ለሚጀምሩ ተመላሾች፦ ሰዎችን መምራት፣ ማቀድና ገንዘብ ማስተዳደር።" },
      modules: [{ en: "Leading a team", am: "ቡድን መምራት" }, { en: "Business planning", am: "የቢዝነስ ዕቅድ" }, { en: "Financial management", am: "የፋይናንስ አስተዳደር" }, { en: "Communication and negotiation", am: "ግንኙነትና ድርድር" }],
      format: { en: "Workshops and coaching", am: "ወርክሾፖችና ማማከር" },
      image: ph("course-leadership"), alt: { en: "A team of young professionals", am: "የወጣት ባለሙያዎች ቡድን" },
    },
    {
      key: "predeparture", label: { en: "Pre-Departure Orientation", am: "ቅድመ ጉዞ ኦሬንቴሽን" },
      title: { en: "Mandatory Pre-Departure Orientation", am: "የግዴታ ቅድመ ጉዞ ኦሬንቴሽን" },
      desc: { en: "Everything a worker needs to know before travelling: rights, contracts, culture, safety and who to call for help.", am: "ሠራተኛ ከመጓዙ በፊት ማወቅ ያለበት ሁሉ፦ መብቶች፣ ውሎች፣ ባህል፣ ደኅንነትና ለዕርዳታ ማንን መጥራት እንዳለበት።" },
      modules: [{ en: "Your rights and your contract", am: "መብቶችዎና ውልዎ" }, { en: "Culture and daily life", am: "ባህልና የዕለት ተዕለት ሕይወት" }, { en: "Health and personal safety", am: "ጤናና የግል ደኅንነት" }, { en: "Emergency contacts and support", am: "የአስቸኳይ ጊዜ ግንኙነቶችና ድጋፍ" }],
      format: { en: "Classroom, Addis Ababa campus", am: "በክፍል፣ አዲስ አበባ ግቢ" },
      image: ph("course-predeparture"), alt: { en: "Trainees in an orientation briefing", am: "ሠልጣኞች በኦሬንቴሽን ገለጻ ላይ" },
    },
  ] as { key: ProgrammeKey; label: L; title: L; desc: L; modules: L[]; format: L; image: string; alt: L }[],
};

/* ───────────── J. Employer vetting pipeline ───────────── */
export const pipeline = {
  eyebrow: { en: "For Employers", am: "ለአሠሪዎች" } satisfies L,
  heading: { en: "A transparent vetting pipeline.", am: "ግልጽ የማጣራት ሂደት።" } satisfies L,
  lead: { en: "Every shortlisted candidate passes the same five checks before you meet them, so you interview people who are ready to start.", am: "እያንዳንዱ የተመረጠ እጩ እርስዎን ከማግኘቱ በፊት ተመሳሳይ አምስት ማጣሪያዎችን ያልፋል፤ ስለዚህ ለመጀመር ዝግጁ የሆኑ ሰዎችን ቃለ መጠይቅ ያደርጋሉ።" } satisfies L,
  steps: [
    { title: { en: "Background verification", am: "የማንነት ማጣራት" }, text: { en: "Identity, police clearance and references", am: "ማንነት፣ የፖሊስ ማረጋገጫና ማጣቀሻዎች" } },
    { title: { en: "Practical trade testing", am: "የተግባር ሙያ ፈተና" }, text: { en: "Skills shown on real tasks, not on paper", am: "በወረቀት ሳይሆን በእውነተኛ ተግባራት የታየ ክህሎት" } },
    { title: { en: "Psychometric evaluation", am: "የሥነ ልቦና ግምገማ" }, text: { en: "Aptitude, temperament and role fit", am: "ችሎታ፣ ጠባይና ለመደቡ ተስማሚነት" } },
    { title: { en: "Medical clearance", am: "የጤና ምርመራ" }, text: { en: "Certified fitness for the role and destination", am: "ለመደቡና ለመድረሻው የተረጋገጠ ብቃት" } },
    { title: { en: "Document attestation", am: "የሰነድ ማረጋገጫ" }, text: { en: "DARS and embassy authentication", am: "የDARS እና የኤምባሲ ማረጋገጫ" } },
  ] as { title: L; text: L }[],
  cta: { en: "Submit a Manpower Request", am: "የሰው ኃይል ጥያቄ ያስገቡ" } satisfies L,
  image: ph("pipeline"),
  alt: { en: "Danova candidates ready for interview", am: "ለቃለ መጠይቅ ዝግጁ የሆኑ የዳኖቫ እጩዎች" } satisfies L,
};

/* ───────────── L. Insights carousel ───────────── */
export const insights = {
  eyebrow: { en: "News, Insights & Downloads", am: "ዜና፣ ግንዛቤዎችና ማውረጃዎች" } satisfies L,
  heading: { en: "Guides and insights for candidates and employers", am: "ለእጩዎችና ለአሠሪዎች መመሪያዎችና ግንዛቤዎች" } satisfies L,
  all: { en: "All news & insights", am: "ሁሉም ዜናዎችና ግንዛቤዎች" } satisfies L,
  items: [
    { category: { en: "Download · PDF", am: "ማውረጃ · PDF" }, title: { en: "Danova Corporate Profile: services, licences and governance", am: "የዳኖቫ የድርጅት መገለጫ፦ አገልግሎቶች፣ ፈቃዶችና አስተዳደር" }, summary: { en: "Our four business pillars, registration details and quality-assurance methodology in one document.", am: "አራቱ የሥራ ዘርፎቻችን፣ የምዝገባ መረጃና የጥራት ማረጋገጫ ዘዴ በአንድ ሰነድ።" }, action: { en: "Download PDF", am: "PDF ያውርዱ" }, image: ph("insight-1") },
    { category: { en: "Candidate Guide", am: "የእጩ መመሪያ" }, title: { en: "Preparing to work in the Gulf: documents, medicals and your rights", am: "ወደ ባህረ ሰላጤ ለመሥራት መዘጋጀት፦ ሰነዶች፣ የጤና ምርመራና መብቶችዎ" }, summary: { en: "A checklist for passports, police clearance, medical certificates and contract review.", am: "ለፓስፖርት፣ ለፖሊስ ማረጋገጫ፣ ለጤና ምስክር ወረቀትና ለውል ግምገማ የሚሆን ዝርዝር።" }, action: { en: "Read the guide", am: "መመሪያውን ያንብቡ" }, image: ph("insight-2") },
    { category: { en: "Regulatory Update", am: "የሕግ ማሻሻያ" }, title: { en: "What zero placement fees means under Ethiopian overseas employment law", am: "በኢትዮጵያ የውጭ ሥራ ቅጥር ሕግ ዜሮ የምደባ ክፍያ ማለት ምን ማለት ነው" }, summary: { en: "How our ethical recruitment charter protects workers before, during and after deployment.", am: "የሥነ ምግባራዊ ቅጥር ቻርተራችን ሠራተኞችን ከሥምሪት በፊት፣ በሥምሪት ወቅትና በኋላ እንዴት እንደሚጠብቅ።" }, action: { en: "Read the update", am: "ማሻሻያውን ያንብቡ" }, image: ph("insight-3") },
    { category: { en: "Employer Resource", am: "የአሠሪ መገልገያ" }, title: { en: "Hiring guide for UAE, Saudi Arabia and Qatar employers", am: "ለዩኤኢ፣ ለሳዑዲ አረቢያና ለኳታር አሠሪዎች የቅጥር መመሪያ" }, summary: { en: "Timelines, required documents and how our vetting pipeline fits your onboarding.", am: "የጊዜ ሰሌዳ፣ የሚያስፈልጉ ሰነዶችና የማጣራት ሂደታችን ከእርስዎ መቀበል ጋር እንዴት እንደሚስማማ።" }, action: { en: "Read the guide", am: "መመሪያውን ያንብቡ" }, image: ph("insight-4") },
    { category: { en: "Worker Welfare", am: "የሠራተኛ ደኅንነት" }, title: { en: "Our worker welfare and ethical recruitment charter", am: "የሠራተኛ ደኅንነትና የሥነ ምግባራዊ ቅጥር ቻርተራችን" }, summary: { en: "Worker protections, emergency support contacts and post-return reintegration programmes.", am: "የሠራተኛ ጥበቃዎች፣ የአስቸኳይ ጊዜ ድጋፍ ግንኙነቶችና ከተመለሱ በኋላ መልሶ የማቋቋም ፕሮግራሞች።" }, action: { en: "Read the charter", am: "ቻርተሩን ያንብቡ" }, image: ph("insight-5") },
    { category: { en: "Certificates", am: "ሰርተፊኬቶች" }, title: { en: "How employers and embassies can verify a Danova certificate", am: "አሠሪዎችና ኤምባሲዎች የዳኖቫ ሰርተፊኬትን እንዴት ማረጋገጥ ይችላሉ" }, summary: { en: "Look up any training or competency certificate online using its serial number.", am: "ማንኛውንም የሥልጠና ወይም የብቃት ሰርተፊኬት በተከታታይ ቁጥሩ በኦንላይን ያረጋግጡ።" }, action: { en: "Verify a certificate", am: "ሰርተፊኬት ያረጋግጡ" }, image: ph("insight-6") },
  ] as { category: L; title: L; summary: L; action: L; image: string }[],
};

/* ───────────── Destinations map ───────────── */
export const routes = {
  eyebrow: { en: "Where our people work", am: "ሰዎቻችን የሚሠሩበት" } satisfies L,
  heading: { en: "From Addis Ababa to the Gulf.", am: "ከአዲስ አበባ እስከ ባህረ ሰላጤው።" } satisfies L,
  lead: {
    en: "We place verified workers across Ethiopia and in the UAE, Saudi Arabia and Qatar, and stay in contact after they arrive.",
    am: "የተረጋገጡ ሠራተኞችን በመላው ኢትዮጵያና በዩኤኢ፣ በሳዑዲ አረቢያና በኳታር እንመድባለን፤ ከደረሱም በኋላ ግንኙነታችንን እንቀጥላለን።",
  } satisfies L,
  headOffice: { en: "Head office", am: "ዋና ቢሮ" } satisfies L,
  local: { en: "Local placement and training", am: "የሀገር ውስጥ ምደባና ሥልጠና" } satisfies L,
  overseas: { en: "Overseas placement", am: "የውጭ አገር ምደባ" } satisfies L,
  cities: {
    addis: { en: "Addis Ababa", am: "አዲስ አበባ" } satisfies L,
    dubai: { en: "Dubai", am: "ዱባይ" } satisfies L,
    riyadh: { en: "Riyadh", am: "ሪያድ" } satisfies L,
    doha: { en: "Doha", am: "ዶሃ" } satisfies L,
  },
};
