import type { Locale } from "@/i18n/config";

/** Welcome tour: the 6 steps, in the order they show. */
export const TOUR_STEPS = ["lessons", "games", "exams", "live", "tools", "offer"] as const;
export type TourStep = (typeof TOUR_STEPS)[number];

export type TourText = { title: string; body: string };
export type TourTexts = { heading: string; steps: Record<TourStep, TourText> };

/** Built-in texts. The teacher can change each one in Admin > Welcome tour. {code} = the coupon code. */
export const DEFAULT_TOUR_TEXTS: Record<Locale, TourTexts> = {
  ar: {
    heading: "تعرّف على منصة Level UP 2BAC في 6 خطوات",
    steps: {
      lessons: {
        title: "📚 الدروس",
        body: "10 وحدات فيها فيديوهات مشروحة، تمارين تفاعلية ودروس الاستماع. الوحدة 1 مجانية: تقدر تبدا منها دابا.",
      },
      games: {
        title: "🎮 منطقة الألعاب",
        body: "راجع دروس اللغة الإنجليزية واستعد للامتحان الوطني بألعاب ممتعة.",
      },
      exams: {
        title: "📝 الامتحانات الوطنية",
        body: "امتحانات وطنية سابقة تفاعلية مع التصحيح، ستساعدك على فهم طريقة الجواب على جميع أسئلة الامتحان.",
      },
      live: {
        title: "🔴 الحصص المباشرة",
        body: "تعرّف على مواعيد الحصص المباشرة المجانية والمدفوعة، وطرح أسئلتك على الأستاذ مباشرة.",
      },
      tools: {
        title: "🧭 أدوات الباك",
        body: "احسب معدلك واكتشف المدارس والمعاهد اللي تقدر تدخل ليها من بعد الباك.",
      },
      offer: {
        title: "🎁 العرض ديالك",
        body: "جرّب الوحدة 1 مجاناً، ومنين تكون واجد سجّل فالدورة كاملة بكود التخفيض {code}.",
      },
    },
  },
  fr: {
    heading: "Découvre Level UP 2BAC en 6 étapes",
    steps: {
      lessons: {
        title: "📚 Les cours",
        body: "10 unités avec des vidéos expliquées, des exercices interactifs et des leçons d'écoute. L'unité 1 est gratuite : commence dès maintenant.",
      },
      games: {
        title: "🎮 La zone de jeux",
        body: "Révise tes cours d'anglais et prépare l'examen national avec des jeux amusants.",
      },
      exams: {
        title: "📝 Les examens nationaux",
        body: "Des examens nationaux des années passées, interactifs et corrigés, pour comprendre comment répondre à toutes les questions de l'examen.",
      },
      live: {
        title: "🔴 Les séances en direct",
        body: "Découvre les dates des séances en direct gratuites et payantes, et pose tes questions au professeur en direct.",
      },
      tools: {
        title: "🧭 Les outils du bac",
        body: "Calcule ta moyenne et découvre les écoles et instituts accessibles après le bac.",
      },
      offer: {
        title: "🎁 Ton offre",
        body: "Essaie l'unité 1 gratuitement, puis inscris-toi au cours complet avec le code promo {code}.",
      },
    },
  },
  en: {
    heading: "Discover Level UP 2BAC in 6 steps",
    steps: {
      lessons: {
        title: "📚 Lessons",
        body: "10 units with explained videos, interactive exercises and listening lessons. Unit 1 is free: start right now.",
      },
      games: {
        title: "🎮 Games zone",
        body: "Review your English lessons and get ready for the national exam with fun games.",
      },
      exams: {
        title: "📝 National exams",
        body: "Past national exams, interactive and corrected, to help you understand how to answer every question of the exam.",
      },
      live: {
        title: "🔴 Live sessions",
        body: "See the dates of the free and paid live sessions, and ask the teacher your questions live.",
      },
      tools: {
        title: "🧭 Bac tools",
        body: "Work out your average and discover the schools and institutes you can join after the bac.",
      },
      offer: {
        title: "🎁 Your offer",
        body: "Try Unit 1 for free, then join the full course with the coupon code {code}.",
      },
    },
  },
};

const ar = {
  // On the site
  replay: "جولة",
  replayLabel: "عاود الجولة ديال المنصة",
  next: "التالي",
  back: "السابق",
  skip: "تخطّي",
  done: "يلاه نبداو",
  step: "الخطوة {n} من {of}",
  open: "افتح",
  tryFree: "جرّب الوحدة 1 مجاناً",
  enroll: "سجّل دابا",
  // Admin
  nav: "جولة الترحيب",
  adminTitle: "جولة الترحيب (6 خطوات)",
  adminLead:
    "كتبان مرة وحدة للتلميذ الجديد اللي مازال ما خلّصش، ملي يدخل لـ«فضائي». كل خطوة كتضوّي على بلاصة فالمنصة. التلميذ يقدر يعاودها بزر «؟ جولة».",
  active: "الجولة خدامة",
  coupon: "كود التخفيض فالخطوة الأخيرة",
  couponHint: "كيتزاد أوتوماتيكيا فصفحة التسجيل. فالنص، {code} كتولّي هي الكود.",
  heading: "العنوان الكبير",
  stepTitle: "العنوان",
  stepBody: "النص",
  stepNames: { lessons: "1. الدروس", games: "2. الألعاب", exams: "3. الامتحانات الوطنية", live: "4. الحصص المباشرة", tools: "5. أدوات الباك", offer: "6. العرض" } as Record<TourStep, string>,
  showAgain: "بيّنها من جديد للتلاميذ اللي شافوها من قبل",
  showAgainHint: "دير علامة غير إلا بدّلتي شي حاجة مهمة.",
  save: "حفظ",
  saved: "تحفظ ✓",
  preview: "شوف الجولة",
  reset: "رجّع النصوص الأصلية",
  setupNeeded: "باش تقدر تعدّل الجولة، شغّل ملف الإعداد 37-welcome-tour.sql فـ Supabase. (الجولة خدامة من دابا بالنصوص الأصلية.)",
  languageNames: { ar: "العربية", fr: "Français", en: "English" } as Record<Locale, string>,
};

type Strings = typeof ar;

const fr: Strings = {
  replay: "Visite",
  replayLabel: "Revoir la visite de la plateforme",
  next: "Suivant",
  back: "Précédent",
  skip: "Passer",
  done: "C'est parti",
  step: "Étape {n} sur {of}",
  open: "Ouvrir",
  tryFree: "Essayer l'unité 1 gratuitement",
  enroll: "S'inscrire",
  nav: "Visite de bienvenue",
  adminTitle: "Visite de bienvenue (6 étapes)",
  adminLead:
    "S'affiche une fois au nouvel élève qui n'a pas encore payé, dans « Mon espace ». Chaque étape met en lumière une partie de la plateforme. L'élève peut la revoir avec le bouton « ? Visite ».",
  active: "Visite activée",
  coupon: "Code promo de la dernière étape",
  couponHint: "Appliqué automatiquement sur la page d'inscription. Dans le texte, {code} devient le code.",
  heading: "Grand titre",
  stepTitle: "Titre",
  stepBody: "Texte",
  stepNames: { lessons: "1. Cours", games: "2. Jeux", exams: "3. Examens nationaux", live: "4. Séances en direct", tools: "5. Outils du bac", offer: "6. Offre" },
  showAgain: "La montrer de nouveau aux élèves qui l'ont déjà vue",
  showAgainHint: "À cocher seulement après un changement important.",
  save: "Enregistrer",
  saved: "Enregistré ✓",
  preview: "Voir la visite",
  reset: "Remettre les textes d'origine",
  setupNeeded: "Pour modifier la visite, exécute le fichier 37-welcome-tour.sql dans Supabase. (La visite marche déjà avec les textes d'origine.)",
  languageNames: ar.languageNames,
};

const en: Strings = {
  replay: "Tour",
  replayLabel: "Replay the platform tour",
  next: "Next",
  back: "Back",
  skip: "Skip",
  done: "Let's go",
  step: "Step {n} of {of}",
  open: "Open",
  tryFree: "Try Unit 1 for free",
  enroll: "Enroll now",
  nav: "Welcome tour",
  adminTitle: "Welcome tour (6 steps)",
  adminLead:
    "Shows once to a new student who hasn't paid yet, on their dashboard. Each step lights up one part of the platform. Students can replay it with the \"? Tour\" button.",
  active: "Tour is on",
  coupon: "Coupon code in the last step",
  couponHint: "Applied automatically on the enroll page. In the text, {code} becomes the code.",
  heading: "Main title",
  stepTitle: "Title",
  stepBody: "Text",
  stepNames: { lessons: "1. Lessons", games: "2. Games", exams: "3. National exams", live: "4. Live sessions", tools: "5. Bac tools", offer: "6. Offer" },
  showAgain: "Show it again to students who already saw it",
  showAgainHint: "Only tick this after an important change.",
  save: "Save",
  saved: "Saved ✓",
  preview: "Preview the tour",
  reset: "Restore the original texts",
  setupNeeded: "To edit the tour, run setup file 37-welcome-tour.sql in Supabase. (The tour already works with the original texts.)",
  languageNames: ar.languageNames,
};

export function tourStrings(locale: Locale): Strings {
  return locale === "fr" ? fr : locale === "en" ? en : ar;
}
