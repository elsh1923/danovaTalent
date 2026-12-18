import type { L } from "./homepage";

/** Candidate / job-seeker registration page (/register). */
export const registerCopy = {
  eyebrow: { en: "Job Seeker Registration", am: "የሥራ ፈላጊ ምዝገባ", ar: "تسجيل الباحثين عن عمل" },
  title: { en: "Register and upload your CV", am: "ይመዝገቡ እና ሲቪዎን ይጫኑ", ar: "سجّل وارفع سيرتك الذاتية" },
  lead: {
    en: "Create your candidate profile once. Our recruitment team matches you with verified vacancies in Ethiopia and abroad.",
    am: "የእጩ መገለጫዎን አንድ ጊዜ ይፍጠሩ። የቅጥር ቡድናችን በኢትዮጵያና በውጭ አገር ከተረጋገጡ ክፍት ቦታዎች ጋር ያዛምድዎታል።",
    ar: "أنشئ ملفك كمرشح مرة واحدة، وسيقوم فريق التوظيف بمطابقتك مع الوظائف الموثّقة في إثيوبيا والخارج.",
  },
  formTitle: { en: "Your details & CV", am: "ዝርዝር መረጃዎ እና ሲቪ", ar: "بياناتك والسيرة الذاتية" },
  formLead: {
    en: "Fill in your background and attach your CV. Registration is completely free.",
    am: "መረጃዎን ይሙሉ እና ሲቪዎን ያያይዙ። ምዝገባ ሙሉ በሙሉ ነፃ ነው።",
    ar: "أدخل بياناتك وأرفق سيرتك الذاتية. التسجيل مجاني تمامًا.",
  },
  signInPrompt: {
    en: "Have an email? Sign in first so your profile stays linked to your account.",
    am: "ኢሜይል አለዎት? መገለጫዎ ከመለያዎ ጋር እንዲያያዝ መጀመሪያ ይግቡ።",
    ar: "هل لديك بريد إلكتروني؟ سجّل الدخول أولًا لربط ملفك بحسابك.",
  },
  sector: { en: "Preferred sector (optional)", am: "የሚመርጡት ዘርፍ (አማራጭ)", ar: "القطاع المفضّل (اختياري)" },
  destination: { en: "Preferred destination (optional)", am: "የሚመርጡት መድረሻ (አማራጭ)" , ar: "الوجهة المفضّلة (اختياري)" },
  desiredRole: { en: "Job title or trade you are looking for (optional)", am: "የሚፈልጉት የሥራ መደብ ወይም ሙያ (አማራጭ)", ar: "المسمى الوظيفي أو المهنة المطلوبة (اختياري)" },
  desiredRolePh: { en: "e.g. Housekeeping attendant, caregiver, electrician", am: "ለምሳሌ፦ የሆቴል ክፍል አስተናጋጅ፣ ተንከባካቢ፣ ኤሌክትሪሻን", ar: "مثال: عامل تدبير فندقي، مقدم رعاية، كهربائي" },
  summary: { en: "Skills, certificates or anything else to know (optional)", am: "ክህሎቶች፣ ሰርተፊኬቶች ወይም ሌላ መረጃ (አማራጭ)", ar: "المهارات أو الشهادات أو أي معلومات إضافية (اختياري)" },
  consent: {
    en: "I agree that Danova may store my profile and CV to match me with suitable job openings.",
    am: "ዳኖቫ ከተስማሚ ክፍት የሥራ ቦታዎች ጋር ለማዛመድ መገለጫዬንና ሲቪዬን እንዲያስቀምጥ እስማማለሁ።",
    ar: "أوافق على أن تحفظ دانوفا ملفي وسيرتي الذاتية لمطابقتي مع الوظائف المناسبة.",
  },
  submit: { en: "Complete registration", am: "ምዝገባውን አጠናቅቅ", ar: "إتمام التسجيل" },
  duplicate: {
    en: "This phone number is already registered. Call us if you need to update your CV or details.",
    am: "ይህ ስልክ ቁጥር አስቀድሞ ተመዝግቧል። ሲቪዎን ወይም መረጃዎን ማዘመን ከፈለጉ ይደውሉልን።",
    ar: "رقم الهاتف هذا مسجّل بالفعل. اتصل بنا إذا أردت تحديث سيرتك الذاتية أو بياناتك.",
  },
  doneTitle: { en: "Registration complete", am: "ምዝገባው ተጠናቋል", ar: "تم التسجيل بنجاح" },
  doneBody: {
    en: "Your profile and CV are now with our recruitment team. We will contact you when a matching vacancy opens.",
    am: "መገለጫዎና ሲቪዎ አሁን ለቅጥር ቡድናችን ደርሷል። ተዛማጅ ክፍት ቦታ ሲኖር እናገኝዎታለን።",
    ar: "تم إرسال ملفك وسيرتك الذاتية إلى فريق التوظيف لدينا. سنتواصل معك عند توفر وظيفة مناسبة.",
  },
  demoNote: {
    en: "Demo: registration database is not connected yet, so this entry was not saved.",
    am: "ማሳያ፦ የምዝገባ ዳታቤዝ ገና ስላልተገናኘ ይህ መረጃ አልተቀመጠም።",
    ar: "عرض تجريبي: قاعدة بيانات التسجيل غير متصلة بعد، لذا لم يتم حفظ هذا الطلب.",
  },
  registerAnother: { en: "Register another candidate", am: "ሌላ እጩ መዝግብ", ar: "تسجيل مرشح آخر" },
  browseOpenings: { en: "Browse open vacancies", am: "ክፍት የሥራ ቦታዎችን ይመልከቱ", ar: "تصفّح الوظائف المتاحة" },
  howTitle: { en: "How registration works", am: "ምዝገባው እንዴት እንደሚሠራ", ar: "كيف يعمل التسجيل" },
  how1: {
    en: "Your profile and CV enter Danova's verified candidate pool.",
    am: "መገለጫዎና ሲቪዎ በዳኖቫ የተረጋገጠ የእጩዎች መዝገብ ውስጥ ይገባል።",
    ar: "ينضم ملفك وسيرتك الذاتية إلى قاعدة مرشحي دانوفا الموثّقة.",
  },
  how2: {
    en: "Recruiters match your experience, languages and passport status to employer requests.",
    am: "ቀጣሪዎቻችን ልምድዎን፣ ቋንቋዎችዎንና የፓስፖርት ሁኔታዎን ከአሠሪ ጥያቄዎች ጋር ያዛምዳሉ።",
    ar: "يطابق مسؤولو التوظيف خبرتك ولغاتك وحالة جواز سفرك مع طلبات أصحاب العمل.",
  },
  how3: {
    en: "Shortlisted candidates are called for assessment, training and placement with zero overseas fees.",
    am: "የተመረጡ እጩዎች ለግምገማ፣ ለሥልጠናና ያለምንም የውጭ ምደባ ክፍያ ለሥራ ይጠራሉ።",
    ar: "يُدعى المرشحون المختارون للتقييم والتدريب والتوظيف دون أي رسوم توظيف في الخارج.",
  },
  openRolesCardTitle: { en: "Want to apply to a specific vacancy?", am: "ለተወሰነ ክፍት ቦታ ማመልከት ይፈልጋሉ?", ar: "هل تريد التقديم على وظيفة محددة؟" },
  openRolesCardBody: {
    en: "Explore active openings by sector and destination on the jobs board.",
    am: "ንቁ ክፍት ቦታዎችን በዘርፍና በመድረሻ በሥራ ሰሌዳው ላይ ይመልከቱ።",
    ar: "استعرض الوظائف النشطة حسب القطاع والوجهة في لوحة الوظائف.",
  },
  accountCardTitle: { en: "Already applied for a job?", am: "ለሥራ አስቀድመው አመልክተዋል?", ar: "هل قدّمت على وظيفة من قبل؟" },
  accountCardBody: {
    en: "Sign in with your email link to check the status of your applications.",
    am: "የማመልከቻዎችዎን ሁኔታ ለማየት በኢሜይል ሊንክዎ ይግቡ።",
    ar: "سجّل الدخول عبر رابط بريدك الإلكتروني لمتابعة حالة طلباتك.",
  },
} satisfies Record<string, L>;
