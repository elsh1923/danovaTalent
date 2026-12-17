export type Lang = "en" | "am" | "ar";
/** Translatable text. Arabic usually comes from ar.json; database content can carry its own `ar`. */
export type L = { en: string; am: string; ar?: string };

export interface NavChild { label: L; href: string; /** opens this sector in the industry explorer */ industry?: string }
export interface NavItem { key: string; label: L; href: string; children?: NavChild[] }

export const company = {
  name: "Danova Talent and Training PLC",
  short: "Danova",
  tin: "0113143453",
  vat: "44341191696",
  phone: "+251 910 305 150",
  phone2: "+251 978 059 898",
  email: "danovatalent@gmail.com",
  addressShort: { en: "Bole Sub-City, Addis Ababa", am: "ቦሌ ክፍለ ከተማ፣ አዲስ አበባ" } satisfies L,
  address: { en: "Bole Sub-City, Woreda 05, House No. New, Behind Kokeb Building, Addis Ababa, Ethiopia", am: "ቦሌ ክፍለ ከተማ፣ ወረዳ 05፣ የቤት ቁጥር አዲስ፣ ከኮከብ ሕንፃ ጀርባ፣ አዲስ አበባ፣ ኢትዮጵያ" } satisfies L,
};

export const utility = {
  tin: { en: "TIN", am: "ቲን" } satisfies L,
  portals: [
    { label: { en: "Candidate Login", am: "የእጩ መግቢያ" } satisfies L, href: "#" },
    { label: { en: "Employer / Partner Login", am: "የአሠሪ / አጋር መግቢያ" } satisfies L, href: "#" },
    { label: { en: "LMS Student Portal", am: "የተማሪ (LMS) መግቢያ" } satisfies L, href: "#" },
  ],
  language: { en: "Language", am: "ቋንቋ" } satisfies L,
};

const c = (en: string, am: string, href = "#"): NavChild => ({ label: { en, am }, href });

export const nav: NavItem[] = [
  { key: "what", label: { en: "What We Do", am: "የምንሠራው" }, href: "#solutions", children: [
    c("Employment Solutions", "የቅጥር መፍትሔዎች", "#solutions"), c("Training Academy", "የሥልጠና አካዳሚ", "#academy"),
    c("Digital Platforms & Software", "ዲጂታል መድረኮችና ሶፍትዌር", "#solutions"), c("Consultancy & Documentation", "ማማከርና የሰነድ አገልግሎት", "#solutions"),
    c("Vetting Pipeline", "የማጣራት ሂደት", "#pipeline"),
  ] },
  // children filled from the industry explorer's sectors (see Navbar)
  { key: "industries", label: { en: "Industries", am: "ዘርፎች" }, href: "#industries", children: [] },
  { key: "insights", label: { en: "Insights", am: "ግንዛቤዎች" }, href: "#insights", children: [
    c("News & Insights", "ዜናና ግንዛቤዎች", "#insights"), c("Candidate Guides", "የእጩ መመሪያዎች", "#insights"),
    c("Employer Resources", "የአሠሪ መገልገያዎች", "#insights"), c("Corporate Profile (PDF)", "የድርጅት መገለጫ (PDF)", "#insights"),
  ] },
  { key: "who", label: { en: "Who We Are", am: "እኛ ማን ነን" }, href: "#journey", children: [
    c("Our Approach", "አቀራረባችን", "#journey"), c("Where We Work", "የምንሠራባቸው ቦታዎች", "#routes"),
    c("Licences & Credentials", "ፈቃዶችና ማረጋገጫዎች", "#credentials"), c("Contact Us", "ያግኙን", "#contact"),
  ] },
  { key: "academy", label: { en: "Training Academy", am: "የሥልጠና አካዳሚ" }, href: "#academy" },
];

/** Find Jobs dropdown in the header */
export const findJobsMenu = {
  search: { en: "Search Jobs", am: "ሥራ ፈልግ" } satisfies L,
  upload: { en: "Upload CV", am: "ሲቪ ይጫኑ" } satisfies L,
  courses: { en: "Search Courses", am: "ሥልጠና ፈልግ" } satisfies L,
  login: { en: "Candidate Login", am: "የእጩ መግቢያ" } satisfies L,
};

export const cta = {
  tagline: { en: "Talent & Training PLC", am: "Talent & Training PLC" } satisfies L,
  findJobs: { en: "Find Jobs", am: "ሥራ ይፈልጉ" } satisfies L,
  hireTalent: { en: "Hire Talent", am: "ባለሙያ ይቅጠሩ" } satisfies L,
  menu: { en: "Menu", am: "ምናሌ" } satisfies L,
  close: { en: "Close menu", am: "ምናሌ ዝጋ" } satisfies L,
};

export const credentials = {
  eyebrow: { en: "Licensed & Verified", am: "ፈቃድ ያለውና የተረጋገጠ" } satisfies L,
  label: { en: "Official registration and licensing details. Verify any of them with the issuing authority.", am: "ይፋዊ የምዝገባና የፈቃድ መረጃዎች። ከሰጪው ባለሥልጣን ማረጋገጥ ይችላሉ።" } satisfies L,
  items: [
    { label: { en: "MoTRI Commercial Registration", am: "የንግድ ምዝገባ (MoTRI)" } satisfies L, value: "MT/AA/2/0065889/2019" },
    { label: { en: "Business License", am: "የንግድ ፈቃድ" } satisfies L, value: "MT/AA/14/673/50760502/2019" },
    { label: { en: "Ministry of Labor & Skills", am: "የሠራተኛና ክህሎት ሚኒስቴር" } satisfies L, value: { en: "Licensing compliance", am: "የፈቃድ ተገዢነት" } satisfies L },
    { label: { en: "TIN", am: "ቲን" } satisfies L, value: "0113143453" },
    { label: { en: "VAT Registration", am: "የተ.እ.ታ. ምዝገባ" } satisfies L, value: "44341191696" },
    { label: { en: "Ethical recruitment", am: "ሥነ ምግባራዊ ቅጥር" } satisfies L, value: { en: "Zero placement fees for overseas workers", am: "ለውጭ አገር ሠራተኞች ዜሮ የምደባ ክፍያ" } satisfies L },
  ] as { label: L; value: string | L }[],
  register: { en: "Company register", am: "የድርጅት መዝገብ" } satisfies L,
  registered: { en: "Registered in Addis Ababa, Ethiopia", am: "በአዲስ አበባ፣ ኢትዮጵያ የተመዘገበ" } satisfies L,
  copy: { en: "Copy", am: "ቅዳ" } satisfies L,
  copied: { en: "Copied", am: "ተቀድቷል" } satisfies L,
};


export const facts = {
  title: { en: "Danova at a glance", am: "ዳኖቫ በጨረፍታ" } satisfies L,
  items: [
    { value: "4", label: { en: "Business pillars under one licence", am: "በአንድ ፈቃድ ስር ያሉ የሥራ ዘርፎች" } satisfies L },
    { value: "ETB 1.5M", label: { en: "Paid-up capital", am: "የተከፈለ ካፒታል" } satisfies L },
    { value: "0", label: { en: "Placement fees for overseas workers", am: "ለውጭ አገር ሠራተኞች የምደባ ክፍያ" } satisfies L },
    { value: "3", label: { en: "GCC destination markets", am: "የባህረ ሰላጤ መድረሻ ገበያዎች" } satisfies L },
  ],
  note: { en: "Source: company registration and Memorandum of Association.", am: "ምንጭ፦ የድርጅት ምዝገባና የመመሥረቻ ጽሑፍ።" } satisfies L,
};

export const ctaBanner = {
  employer: { q: { en: "Need vetted staff for your company?", am: "ለድርጅትዎ የተመረመሩ ሠራተኞች ይፈልጋሉ?" } satisfies L, d: { en: "Submit a manpower request with headcount, skills and timeline.", am: "የሰው ኃይል ጥያቄ ከብዛት፣ ክህሎትና የጊዜ ሰሌዳ ጋር ያስገቡ።" } satisfies L, cta: { en: "Hire Talent", am: "ባለሙያ ይቅጠሩ" } satisfies L },
  seeker: { q: { en: "Ready to work or train?", am: "ለመሥራት ወይም ለመሰልጠን ዝግጁ ነዎት?" } satisfies L, d: { en: "Browse verified vacancies and upcoming training cohorts.", am: "የተረጋገጡ ክፍት ሥራዎችንና መጪ የሥልጠና ቡድኖችን ይመልከቱ።" } satisfies L, cta: { en: "Find Jobs & Training", am: "ሥራና ሥልጠና ይፈልጉ" } satisfies L },
};

export const footer = {
  overview: { en: "Danova Talent and Training PLC provides foreign and domestic employment, TVET and pre-departure training, digital HR platforms and management consultancy from Addis Ababa.", am: "ዳኖቫ ታለንት ኤንድ ትሬኒንግ ኃ.የተ.የግ.ማ. ከአዲስ አበባ የውጭና የሀገር ውስጥ ቅጥር፣ የቴክኒክና ቅድመ ጉዞ ሥልጠና፣ ዲጂታል የሰው ሀብት መድረኮችንና የማኔጅመንት ማማከር አገልግሎት ይሰጣል።" } satisfies L,
  officeTitle: { en: "Head office", am: "ዋና ቢሮ" } satisfies L,
  whatsapp: { en: "Phone / WhatsApp", am: "ስልክ / ዋትሳፕ" } satisfies L,
  columns: [
    { title: { en: "For Job Seekers", am: "ለሥራ ፈላጊዎች" }, links: [{ en: "Jobs", am: "ሥራዎች" }, { en: "Overseas & Local Placement", am: "የውጭና የሀገር ውስጥ ምደባ" }, { en: "Candidate Portal", am: "የእጩ መግቢያ" }, { en: "Worker Welfare Charter", am: "የሠራተኛ ደኅንነት ቻርተር" }] },
    { title: { en: "For Employers", am: "ለአሠሪዎች" }, links: [{ en: "Hire Talent", am: "ባለሙያ ይቅጠሩ" }, { en: "Manpower Request", am: "የሰው ኃይል ጥያቄ" }, { en: "Vetting Pipeline", am: "የማጣራት ሂደት" }, { en: "B2B Partner Portal", am: "የB2B አጋር መግቢያ" }] },
    { title: { en: "Academy & Digital", am: "አካዳሚና ዲጂታል" }, links: [{ en: "TVET & Pre-Departure", am: "ቴክኒክና ቅድመ ጉዞ" }, { en: "Verify Certificate", am: "ሰርተፊኬት ያረጋግጡ" }, { en: "HRIS / ATS / LMS", am: "HRIS / ATS / LMS" }, { en: "HR Advisory & Documentation", am: "የሰው ሀብት ምክርና ሰነድ" }] },
    { title: { en: "Company & Legal", am: "ድርጅት እና ሕጋዊ" }, links: [{ en: "About Danova", am: "ስለ ዳኖቫ" }, { en: "Leadership & Governance", am: "አመራርና አስተዳደር" }, { en: "Corporate Profile (PDF)", am: "የድርጅት መገለጫ (PDF)" }, { en: "Privacy Policy", am: "የግላዊነት ፖሊሲ" }] },
  ] as { title: L; links: L[] }[],
  newsletter: {
    title: { en: "Job alerts & labour market updates", am: "የሥራ ማሳወቂያና የሠራተኛ ገበያ ዜና" } satisfies L,
    placeholder: { en: "Email address", am: "የኢሜይል አድራሻ" } satisfies L,
    submit: { en: "Subscribe", am: "ተመዝገብ" } satisfies L,
    thanks: { en: "Thank you. Please check your inbox to confirm.", am: "እናመሰግናለን። ለማረጋገጥ የገቢ መልዕክት ሳጥንዎን ይመልከቱ።" } satisfies L,
    invalid: { en: "Enter a valid email address.", am: "ትክክለኛ ኢሜይል አድራሻ ያስገቡ።" } satisfies L,
  },
  copyright: { en: "© 2026 Danova Talent and Training PLC. All rights reserved.", am: "© 2026 ዳኖቫ ታለንት ኤንድ ትሬኒንግ ኃ.የተ.የግ.ማ. መብቱ በህግ የተጠበቀ ነው።" } satisfies L,
};
