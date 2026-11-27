/* =====================================================================
   AYA ELAGHA PORTFOLIO — Default Content Schema (Fallback & Initial Seed)
   كل شيء هنا قابل للتعديل بالكامل من لوحة التحكم (admin.html)
   ===================================================================== */
window.AYA_DEFAULTS = {
  profile: {
    name: { ar: "آية الأغا", en: "Aya N. Elagha" },
    short: { ar: "آية", en: "Aya" },
    role: {
      ar: "مصممة جرافيك · هويات بصرية · بروفايلات شركات · مطبوعات",
      en: "Graphic Designer · Brand Identity · Company Profiles · Print"
    },
    available: true,
    availableText: { ar: "متاحة لمشاريع جديدة", en: "Available for new projects" },
    busyText: { ar: "مشغولة حالياً بمشاريع قائمة", en: "Currently booked" },
    heroTag: { ar: "معرض أعمال · آية الأغا", en: "Portfolio · Aya N. Elagha" },
    heroLine1: { ar: "خلف كل علامة قوية", en: "Behind every strong brand" },
    heroLine2: { ar: "تصميمٌ مدروس", en: "is a thoughtful design" },
    heroSub: {
      ar: "أصمّم هويات وبروفايلات ومحتوى بصرياً يليق بالعلامة ويتحدث بوضوح. هنا مختارات من أعمالي مقسّمة حسب المجموعات.",
      en: "I craft brand identities, company profiles, and visual content that look premium and speak with clarity. Explore a curated selection of my work."
    },
    heroImg: "img/hero.webp",
    statProjects: "+120",
    statYears: "+6",
    whatsapp: "",
    phone: "",
    email: "",
    location: { ar: "فلسطين · متاحة للعمل عن بُعد", en: "Palestine · Available Worldwide" }
  },

  socials: [
    { id: "instagram", label: "Instagram", url: "", enabled: true },
    { id: "behance",   label: "Behance",   url: "", enabled: true },
    { id: "facebook",  label: "Facebook",  url: "", enabled: false },
    { id: "tiktok",    label: "TikTok",    url: "", enabled: false },
    { id: "x",         label: "X (Twitter)", url: "", enabled: false },
    { id: "linkedin",  label: "LinkedIn",  url: "", enabled: false },
    { id: "pinterest", label: "Pinterest", url: "", enabled: false },
    { id: "dribbble",  label: "Dribbble",  url: "", enabled: false }
  ],

  categories: [
    {
      slug: "branding",
      name: { ar: "الهويات البصرية", en: "Brand Identity" },
      enabled: true, order: 1,
      img: "img/branding.webp",
      kicker: { ar: "هوية واحدة، انطباع لا يُنسى", en: "One identity, a lasting impression" },
      desc: {
        ar: "شعارات وأنظمة هوية متكاملة: الألوان، الخطوط، القرطاسية ودليل الاستخدام، مصمّمة لتعيش طويلاً.",
        en: "Logos and complete identity systems: colour, typography, stationery, and brand guidelines built to last."
      }
    },
    {
      slug: "profiles",
      name: { ar: "بروفايلات الشركات", en: "Company Profiles" },
      enabled: true, order: 2,
      img: "img/profiles.webp",
      kicker: { ar: "قصة الشركة، صفحةً بصفحة", en: "The company story, page by page" },
      desc: {
        ar: "بروفايلات شركات تقدّم الرؤية والخدمات والإنجازات بلغة بصرية واضحة وأنيقة تليق بالعلامة.",
        en: "Company profiles presenting vision, services, and milestones in a clear, refined visual language."
      }
    },
    {
      slug: "social",
      name: { ar: "السوشيال ميديا", en: "Social Media" },
      enabled: true, order: 3,
      img: "img/social.webp",
      kicker: { ar: "حسابات كاملة بهوية واحدة", en: "Whole accounts, one identity" },
      desc: {
        ar: "تصاميم منشورات وقوالب وحملات متناسقة تجعل الحساب يبدو كقطعة فنية واحدة متكاملة.",
        en: "Cohesive posts, templates, and campaigns crafted so the entire feed reads as one unified piece."
      }
    },
    {
      slug: "print",
      name: { ar: "المطبوعات", en: "Print Design" },
      enabled: true, order: 4,
      img: "img/print.webp",
      kicker: { ar: "ورق يُلمس ويُتذكّر", en: "Paper you can feel and remember" },
      desc: {
        ar: "بروشورات وملصقات ومطويات وبطاقات، مجهّزة للطباعة بدقة عالية واهتمام بأدق التفاصيل.",
        en: "Brochures, posters, flyers, and menus, print-ready with precision and craftsmanship."
      }
    },
    {
      slug: "kids",
      name: { ar: "تصاميم الأطفال", en: "Kids Corner" },
      enabled: true, order: 5,
      img: "img/kids.webp",
      kicker: { ar: "تصاميم يتعلّم بها الصغار بحب", en: "Designs little ones learn with, lovingly" },
      desc: {
        ar: "بطاقات تعليمية وبروفايلات لمراكز الأطفال والمدارس، بألوان دافئة ورسومات ودودة.",
        en: "Educational cards and profiles for kindergartens and schools in warm colours and friendly illustrations."
      }
    },
    {
      slug: "packaging",
      name: { ar: "التغليف", en: "Packaging" },
      enabled: true, order: 6,
      img: "img/packaging.webp",
      kicker: { ar: "انطباع فاخر من أول لمسة", en: "A premium first touch" },
      desc: {
        ar: "تغليف وعلب وملصقات منتجات تمنح العلامة حضوراً فاخراً على الرف وبين يدي العميل.",
        en: "Boxes, labels, and bags that give brands an unforgettable luxury presence on the shelf and in hand."
      }
    }
  ],

  projects: [
    {
      id: "p-brand-1", cat: "branding", year: "2026",
      img: "img/branding.webp",
      title: { ar: "هوية مطعم «سُفرة»", en: "“Sufra” Restaurant Identity" },
      client: { ar: "مطاعم", en: "F&B" },
      desc: {
        ar: "تصميم هوية بصرية كاملة لمطعم سُفرة تشمل الشعار، الألوان الدافئة، القرطاسية، وتطبيقات القائمة والتغليف.",
        en: "Complete brand identity for Sufra restaurant including logo, warm palette, stationery, menu, and packaging."
      }
    },
    {
      id: "p-brand-2", cat: "branding", year: "2025",
      img: "img/branding.webp",
      title: { ar: "نظام هوية لعيادة تجميل", en: "Identity System for a Beauty Clinic" },
      client: { ar: "صحة وتجميل", en: "Health & Beauty" },
      desc: {
        ar: "هوية راقية وهادئة لعيادة تجميل تعكس الثقة والنعومة في كل نقطة تواصل مع العميلات.",
        en: "Refined, serene visual identity for a beauty clinic expressing trust and elegance at every touchpoint."
      }
    },
    {
      id: "p-brand-3", cat: "branding", year: "2025",
      img: "img/hero.webp",
      title: { ar: "شعار وقرطاسية لشركة استشارات", en: "Logo & Stationery for a Consultancy" },
      client: { ar: "أعمال", en: "Business" },
      desc: {
        ar: "شعار هندسي متزن مع باقة قرطاسية فاخرة بختم ذهبي وأوراق رسمية وبطاقات أعمال.",
        en: "Balanced geometric mark paired with luxury gold-foiled stationery, letterheads, and business cards."
      }
    },
    {
      id: "p-prof-1", cat: "profiles", year: "2026",
      img: "img/profiles.webp",
      title: { ar: "بروفايل شركة مقاولات", en: "Construction Company Profile" },
      client: { ar: "عقارات ومقاولات", en: "Real Estate" },
      desc: {
        ar: "ملف تعريفي متكامل من 24 صفحة يستعرض المشاريع والقدرات الهندسية بأسلوب تحريري فاخر.",
        en: "A 24-page editorial profile showcasing architectural projects and engineering capabilities."
      }
    },
    {
      id: "p-prof-2", cat: "profiles", year: "2025",
      img: "img/profiles.webp",
      title: { ar: "بروفايل مؤسسة تعليمية", en: "Education Institute Profile" },
      client: { ar: "تعليم", en: "Education" },
      desc: {
        ar: "تصميم بروفايل أكاديمي منظم يسهل قراءة البرامج الدراسية والرؤية التعليمية بوضوح.",
        en: "Structured academic profile presenting programs and institutional vision with visual clarity."
      }
    },
    {
      id: "p-soc-1", cat: "social", year: "2026",
      img: "img/social.webp",
      title: { ar: "حملة رمضان لعلامة قهوة", en: "Ramadan Campaign for a Coffee Brand" },
      client: { ar: "حملات", en: "Campaign" },
      desc: {
        ar: "سلسلة تصاميم موسمية ومنشورات تفاعلية وستوريز متناسقة الهوية طوال الشهر الكريم.",
        en: "Seasonal campaign suite of cohesive feed posts and interactive stories."
      }
    },
    {
      id: "p-soc-2", cat: "social", year: "2025",
      img: "img/social.webp",
      title: { ar: "قوالب إنستغرام لعيادة", en: "Instagram Templates for a Clinic" },
      client: { ar: "قوالب", en: "Templates" },
      desc: {
        ar: "مجموعة قوالب قابلة للتعديل تمنح الحساب مظهراً احترافياً متناسقاً وسريع النشر.",
        en: "Reusable template kit giving the Instagram feed a cohesive, studio-grade appearance."
      }
    },
    {
      id: "p-prt-1", cat: "print", year: "2026",
      img: "img/print.webp",
      title: { ar: "مطوية ثلاثية لمعرض فني", en: "Tri-fold for an Art Exhibition" },
      client: { ar: "فعاليات", en: "Events" },
      desc: {
        ar: "مطوية مطبوعة بزخارف ذهبية وتنسيق طباعي دقيق جاهز للمطبعة بدقة CMYK عالية.",
        en: "Gold-accented tri-fold brochure engineered with print-ready CMYK precision."
      }
    },
    {
      id: "p-kids-1", cat: "kids", year: "2026",
      img: "img/kids.webp",
      title: { ar: "بطاقات الحروف الأولى", en: "My First Letters Cards" },
      client: { ar: "تعليمي", en: "Learning" },
      desc: {
        ar: "مجموعة بطاقات تعليمية مصوّرة للأطفال بألوان باستيل مريحة للعين وتصميم محبب.",
        en: "Illustrated educational flashcards for kids in soothing pastel tones."
      }
    },
    {
      id: "p-pkg-1", cat: "packaging", year: "2026",
      img: "img/packaging.webp",
      title: { ar: "علب عطور فاخرة", en: "Luxury Perfume Boxes" },
      client: { ar: "تجزئة", en: "Retail" },
      desc: {
        ar: "تصميم علب وأكياس عطور باللون الأسود الملكي وطباعة فويل ذهبي بارز.",
        en: "Royal matte-black perfume boxes and bags accented with embossed gold foil."
      }
    }
  ],

  services: [
    { id: "s1", cat: "branding",  icon: "◆", title: { ar: "هوية بصرية متكاملة", en: "Complete Brand Identity" }, desc: { ar: "شعار، ألوان، خطوط ودليل استخدام شامل.", en: "Logo, colour palette, typography, and brand guide." } },
    { id: "s2", cat: "profiles",  icon: "▤", title: { ar: "بروفايل شركة", en: "Company Profile" }, desc: { ar: "تصميم وتنسيق محتوى البروفايل كاملاً.", en: "Full editorial layout and visual presentation." } },
    { id: "s3", cat: "social",    icon: "◎", title: { ar: "إدارة بصرية للسوشيال", en: "Social Media Design" }, desc: { ar: "قوالب وحملات ومنشورات متناسقة.", en: "Templates, campaigns, and cohesive monthly feeds." } },
    { id: "s4", cat: "print",     icon: "▣", title: { ar: "تصاميم مطبوعة", en: "Print Design" }, desc: { ar: "بروشورات، ملصقات، قوائم وبطاقات.", en: "Brochures, posters, menus, and cards." } },
    { id: "s5", cat: "kids",      icon: "✿", title: { ar: "تصاميم تعليمية", en: "Learning Materials" }, desc: { ar: "بطاقات ووسائل تعليمية للأطفال.", en: "Flashcards and educational aids for children." } },
    { id: "s6", cat: "packaging", icon: "⬡", title: { ar: "تغليف المنتجات", en: "Packaging Design" }, desc: { ar: "علب وملصقات بلمسة فاخرة.", en: "Boxes, labels, and bags with a luxury finish." } }
  ],

  reviews: [
    {
      id: "r1",
      name: { ar: "سارة م.", en: "Sara M." },
      role: { ar: "صاحبة متجر", en: "Boutique Owner" },
      quote: {
        ar: "فهمت فكرتي من أول حديث، والنتيجة كانت أجمل مما تخيّلت. تعامل راقٍ والتزام بالمواعيد.",
        en: "She understood my vision from the very first chat, and the result exceeded expectations. Classy and punctual."
      }
    },
    {
      id: "r2",
      name: { ar: "أحمد ع.", en: "Ahmad A." },
      role: { ar: "مدير شركة", en: "Company Director" },
      quote: {
        ar: "بروفايل الشركة صار واجهتنا أمام العملاء. ترتيب، وضوح، وفخامة في كل صفحة.",
        en: "Our company profile became our signature face to clients. Order, clarity, and elegance on every page."
      }
    },
    {
      id: "r3",
      name: { ar: "ريم ك.", en: "Reem K." },
      role: { ar: "مديرة روضة", en: "Kindergarten Director" },
      quote: {
        ar: "بطاقات الأطفال أحبّها الصغار والأهالي معاً. ألوان مريحة وتفاصيل مدروسة.",
        en: "Both kids and parents loved the learning cards. Calming colours and thoughtful details."
      }
    }
  ],

  security: {
    password: ""
  }
};
