/* =====================================================================
   Portfolio content — edit this file to update the site's text & work.
   Category visibility is NOT set here: it lives in the database and is
   switched on/off from the control panel at /admin.
   ===================================================================== */
window.AYA = {
  name: { ar: "أية الاغا", en: "Aya Elagha" },
  short: { ar: "أية", en: "Aya" },

  /* Set a WhatsApp number in international format (digits only, e.g. "9705XXXXXXXX")
     to show WhatsApp buttons. Leave empty to rely on the contact form only. */
  whatsapp: "",

  /* Fallback list, used only if the API can't be reached. */
  categories: [
    { slug: "branding",  name: { ar: "الهويات البصرية",  en: "Brand identity" },   enabled: true, order: 1 },
    { slug: "profiles",  name: { ar: "بروفايلات الشركات", en: "Company profiles" }, enabled: true, order: 2 },
    { slug: "social",    name: { ar: "السوشيال ميديا",    en: "Social media" },     enabled: true, order: 3 },
    { slug: "print",     name: { ar: "المطبوعات",         en: "Print" },            enabled: true, order: 4 },
    { slug: "kids",      name: { ar: "تصاميم الأطفال",    en: "Kids corner" },      enabled: true, order: 5 },
    { slug: "packaging", name: { ar: "التغليف",           en: "Packaging" },        enabled: true, order: 6 },
  ],

  /* Per-category showcase content (image + intro + project index). */
  collections: {
    branding: {
      img: "/img/branding.png",
      kicker: { ar: "هوية واحدة، انطباع لا يُنسى", en: "One identity, a lasting impression" },
      desc: {
        ar: "شعارات وأنظمة هوية متكاملة: الألوان، الخطوط، القرطاسية ودليل الاستخدام، مصمّمة لتعيش طويلاً.",
        en: "Logos and complete identity systems: colour, type, stationery and usage guides, built to last.",
      },
      projects: [
        { t: { ar: "هوية مطعم «سُفرة»", en: "“Sufra” restaurant identity" }, c: { ar: "مطاعم", en: "F&B" }, y: "2026" },
        { t: { ar: "نظام هوية لعيادة تجميل", en: "Identity system for a beauty clinic" }, c: { ar: "صحة", en: "Health" }, y: "2025" },
        { t: { ar: "شعار وقرطاسية لشركة استشارات", en: "Logo & stationery for a consultancy" }, c: { ar: "أعمال", en: "Business" }, y: "2025" },
        { t: { ar: "إعادة تصميم هوية متجر عطور", en: "Perfume boutique rebrand" }, c: { ar: "تجزئة", en: "Retail" }, y: "2024" },
      ],
    },
    profiles: {
      img: "/img/profiles.png",
      kicker: { ar: "قصة الشركة، صفحةً بصفحة", en: "The company story, page by page" },
      desc: {
        ar: "بروفايلات شركات تقدّم الرؤية والخدمات والإنجازات بلغة بصرية واضحة وأنيقة تليق بالعلامة.",
        en: "Company profiles presenting vision, services and milestones in a clear, elegant visual language.",
      },
      projects: [
        { t: { ar: "بروفايل شركة مقاولات", en: "Construction company profile" }, c: { ar: "عقارات", en: "Real estate" }, y: "2026" },
        { t: { ar: "بروفايل مؤسسة تعليمية", en: "Education institute profile" }, c: { ar: "تعليم", en: "Education" }, y: "2025" },
        { t: { ar: "سلسلة كتيّبات لجامعة", en: "University brochure series" }, c: { ar: "أكاديمي", en: "Academic" }, y: "2025" },
        { t: { ar: "بروفايل جمعية خيرية", en: "Charity organisation profile" }, c: { ar: "قطاع ثالث", en: "Non-profit" }, y: "2024" },
      ],
    },
    social: {
      img: "/img/social.png",
      kicker: { ar: "حسابات كاملة بهوية واحدة", en: "Whole accounts, one identity" },
      desc: {
        ar: "تصاميم منشورات وقوالب وحملات متناسقة تجعل الحساب يبدو كقطعة واحدة متكاملة.",
        en: "Posts, templates and campaigns designed so the whole feed reads as a single piece.",
      },
      projects: [
        { t: { ar: "حملة رمضان لعلامة قهوة", en: "Ramadan campaign for a coffee brand" }, c: { ar: "حملات", en: "Campaign" }, y: "2026" },
        { t: { ar: "قوالب إنستغرام لعيادة", en: "Instagram templates for a clinic" }, c: { ar: "قوالب", en: "Templates" }, y: "2025" },
        { t: { ar: "كاروسيل تعريفي لمنصة تعليمية", en: "Intro carousel for an e-learning platform" }, c: { ar: "محتوى", en: "Content" }, y: "2025" },
      ],
    },
    print: {
      img: "/img/print.png",
      kicker: { ar: "ورق يُلمس ويُتذكّر", en: "Paper you can feel and remember" },
      desc: {
        ar: "بروشورات وملصقات ومطويات وبطاقات، مجهّزة للطباعة بدقة عالية واهتمام بأدق التفاصيل.",
        en: "Brochures, posters, flyers and cards, print-ready with attention to every detail.",
      },
      projects: [
        { t: { ar: "مطوية ثلاثية لمعرض فني", en: "Tri-fold for an art exhibition" }, c: { ar: "فعاليات", en: "Events" }, y: "2026" },
        { t: { ar: "ملصقات مؤتمر سنوي", en: "Annual conference posters" }, c: { ar: "مؤتمرات", en: "Conferences" }, y: "2025" },
        { t: { ar: "قائمة طعام مطبوعة", en: "Printed restaurant menu" }, c: { ar: "مطاعم", en: "F&B" }, y: "2024" },
      ],
    },
    kids: {
      img: "/img/kids.png",
      kicker: { ar: "تصاميم يتعلّم بها الصغار بحب", en: "Designs little ones learn with, lovingly" },
      desc: {
        ar: "بطاقات تعليمية وبروفايلات لمراكز الأطفال والمدارس، بألوان دافئة ورسومات ودودة.",
        en: "Learning cards and profiles for children’s centres and schools, in warm colours and friendly drawings.",
      },
      projects: [
        { t: { ar: "بطاقات الحروف الأولى", en: "My first letters cards" }, c: { ar: "تعليمي", en: "Learning" }, y: "2026" },
        { t: { ar: "بروفايل روضة أطفال", en: "Kindergarten profile" }, c: { ar: "تعليم", en: "Education" }, y: "2025" },
        { t: { ar: "شهادات تقدير للطلاب", en: "Student certificates" }, c: { ar: "مطبوعات", en: "Print" }, y: "2025" },
      ],
    },
    packaging: {
      img: "/img/packaging.png",
      kicker: { ar: "انطباع فاخر من أول لمسة", en: "A premium first touch" },
      desc: {
        ar: "تغليف وعلب وملصقات منتجات تمنح العلامة حضوراً فاخراً على الرف وبين يدي العميل.",
        en: "Boxes, labels and bags that give the brand a premium presence on the shelf and in hand.",
      },
      projects: [
        { t: { ar: "علب عطور فاخرة", en: "Luxury perfume boxes" }, c: { ar: "تجزئة", en: "Retail" }, y: "2026" },
        { t: { ar: "ملصقات منتجات عسل", en: "Honey product labels" }, c: { ar: "أغذية", en: "Food" }, y: "2025" },
      ],
    },
  },

  services: [
    { cat: "branding",  i: "◆", t: { ar: "هوية بصرية متكاملة", en: "Complete brand identity" }, d: { ar: "شعار، ألوان، خطوط ودليل استخدام.", en: "Logo, colour, type and a usage guide." } },
    { cat: "profiles",  i: "▤", t: { ar: "بروفايل شركة", en: "Company profile" }, d: { ar: "تصميم وكتابة محتوى البروفايل كاملاً.", en: "Design and copy for the full profile." } },
    { cat: "social",    i: "◎", t: { ar: "إدارة بصرية للسوشيال", en: "Social media design" }, d: { ar: "قوالب وحملات ومنشورات شهرية.", en: "Templates, campaigns and monthly posts." } },
    { cat: "print",     i: "▣", t: { ar: "تصاميم مطبوعة", en: "Print design" }, d: { ar: "بروشورات، ملصقات، قوائم وبطاقات.", en: "Brochures, posters, menus and cards." } },
    { cat: "kids",      i: "✿", t: { ar: "تصاميم تعليمية", en: "Learning materials" }, d: { ar: "بطاقات ووسائل تعليمية للأطفال.", en: "Cards and learning aids for children." } },
    { cat: "packaging", i: "⬡", t: { ar: "تغليف المنتجات", en: "Packaging" }, d: { ar: "علب وملصقات بلمسة فاخرة.", en: "Boxes and labels with a premium touch." } },
  ],

  reviews: [
    { n: { ar: "سارة م.", en: "Sara M." }, r: { ar: "صاحبة متجر", en: "Shop owner" },
      q: { ar: "فهمت فكرتي من أول حديث، والنتيجة كانت أجمل مما تخيّلت. تعامل راقٍ والتزام بالمواعيد.", en: "She understood my idea from the first chat, and the result was better than I imagined. Classy and on time." } },
    { n: { ar: "أحمد ع.", en: "Ahmad A." }, r: { ar: "مدير شركة", en: "Company director" },
      q: { ar: "بروفايل الشركة صار واجهتنا أمام العملاء. ترتيب، وضوح، وفخامة في كل صفحة.", en: "Our company profile became our face to clients. Order, clarity and elegance on every page." } },
    { n: { ar: "ريم ك.", en: "Reem K." }, r: { ar: "مديرة روضة", en: "Kindergarten head" },
      q: { ar: "بطاقات الأطفال أحبّها الصغار والأهالي معاً. ألوان مريحة وتفاصيل مدروسة.", en: "Kids and parents both loved the cards. Calm colours and thoughtful details." } },
  ],
};
