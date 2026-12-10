/**
 * Post-bac options and their last known pre-selection cut-offs (عتبات الانتقاء).
 *
 * Indicative only: cut-offs change every year and schools publish them late, often
 * only through the convocation lists on cursussup.gov.ma. Each entry keeps the year
 * and the source it came from so it can be checked and updated each summer.
 *
 * kind:
 *  - "threshold": last known cut-off of the pre-selection (then a written exam or file study).
 *  - "minimum":   an official minimum to be allowed to apply / sit the exam.
 *  - "merit":     selection on file or ranking, no single published cut-off.
 *  - "open":      open access with the bac (registration only).
 * formula:
 *  - "75/25":    75% national exam average + 25% regional exam average.
 *  - "national": national exam average only.
 */

export const trackIds = [
  "sm",
  "pc",
  "svt",
  "agro",
  "ste",
  "stm",
  "eco",
  "sgc",
  "lettres",
  "sh",
  "charia",
  "arts",
  "pro",
] as const;
export type TrackId = (typeof trackIds)[number];

export type L10n = { ar: string; fr: string; en: string };

export const trackNames: Record<TrackId, L10n> = {
  sm: { ar: "علوم رياضية (أ / ب)", fr: "Sciences Maths (A / B)", en: "Maths Sciences (A / B)" },
  pc: { ar: "علوم فيزيائية", fr: "Sciences Physiques (PC)", en: "Physics & Chemistry (PC)" },
  svt: { ar: "علوم الحياة والأرض", fr: "Sciences de la Vie et de la Terre (SVT)", en: "Life & Earth Sciences (SVT)" },
  agro: { ar: "علوم زراعية", fr: "Sciences Agronomiques", en: "Agronomic Sciences" },
  ste: { ar: "علوم وتكنولوجيات كهربائية", fr: "Sciences et Technologies Électriques (STE)", en: "Electrical Sciences & Tech (STE)" },
  stm: { ar: "علوم وتكنولوجيات ميكانيكية", fr: "Sciences et Technologies Mécaniques (STM)", en: "Mechanical Sciences & Tech (STM)" },
  eco: { ar: "علوم اقتصادية", fr: "Sciences Économiques", en: "Economics" },
  sgc: { ar: "علوم التدبير المحاسباتي", fr: "Sciences de Gestion Comptable", en: "Accounting Management" },
  lettres: { ar: "آداب", fr: "Lettres", en: "Letters" },
  sh: { ar: "علوم إنسانية", fr: "Sciences Humaines", en: "Human Sciences" },
  charia: { ar: "علوم شرعية", fr: "Sciences de la Charia", en: "Sharia Sciences" },
  arts: { ar: "فنون تطبيقية", fr: "Arts Appliqués", en: "Applied Arts" },
  pro: { ar: "باكالوريا مهنية", fr: "Bac Professionnel", en: "Vocational Bac" },
};

export const categoryIds = ["health", "engineering", "business", "architecture", "prep", "tech", "university", "teaching", "military"] as const;
export type CategoryId = (typeof categoryIds)[number];

export const categoryNames: Record<CategoryId, L10n> = {
  health: { ar: "الطب والصحة", fr: "Médecine et santé", en: "Medicine & health" },
  engineering: { ar: "الهندسة", fr: "Ingénierie", en: "Engineering" },
  business: { ar: "التجارة والتسيير", fr: "Commerce et gestion", en: "Business" },
  architecture: { ar: "الهندسة المعمارية", fr: "Architecture", en: "Architecture" },
  prep: { ar: "الأقسام التحضيرية", fr: "Classes préparatoires", en: "Preparatory classes" },
  tech: { ar: "تكوين تقني قصير", fr: "Formations techniques", en: "Technical studies" },
  university: { ar: "الكليات", fr: "Facultés", en: "Universities" },
  teaching: { ar: "التعليم والإعلام", fr: "Enseignement et communication", en: "Teaching & media" },
  military: { ar: "المدارس العسكرية", fr: "Écoles militaires", en: "Military schools" },
};

export type Kind = "threshold" | "minimum" | "merit" | "open";
export type Formula = "75/25" | "national";

export type PostBacOption = {
  id: string;
  category: CategoryId;
  name: L10n;
  about: L10n;
  kind: Kind;
  formula: Formula;
  /** Tracks that can apply. With kind threshold/minimum, each has its cut-off. */
  cutoffs: Partial<Record<TrackId, number>>;
  /** Tracks that can apply when there is no number (merit / open). */
  tracks?: TrackId[];
  year?: number;
  note?: L10n;
  /** Stable official homepage, checked to load (no deep links). */
  url?: string;
  /** Registration platform. Linked when listed in applyLinks, else shown as text. */
  apply?: string;
  source: string;
};

const ALL: TrackId[] = [...trackIds];
const SCI: TrackId[] = ["sm", "pc", "svt", "agro", "ste", "stm"];
const same = (value: number, tracks: TrackId[]) => Object.fromEntries(tracks.map((t) => [t, value])) as Partial<Record<TrackId, number>>;

export const postBacOptions: PostBacOption[] = [
  {
    id: "medecine",
    category: "health",
    name: { ar: "كليات الطب والصيدلة وطب الأسنان", fr: "Médecine, Pharmacie, Médecine dentaire (FMP / FMD)", en: "Medicine, Pharmacy, Dentistry (FMP / FMD)" },
    about: { ar: "7 سنوات للطب. انتقاء بالنقطة ثم مباراة كتابية.", fr: "7 ans pour la médecine. Présélection sur note puis concours écrit.", en: "7 years for medicine. Grade pre-selection, then a written exam." },
    kind: "minimum",
    formula: "75/25",
    cutoffs: same(12, ["sm", "pc", "svt", "agro"]),
    year: 2026,
    note: { ar: "12/20 هي العتبة الرسمية باش تدوز المباراة، والقبول النهائي كيكون بنقطة المباراة.", fr: "12/20 est le seuil officiel pour passer le concours ; l'admission finale dépend de la note du concours.", en: "12/20 is the official minimum to sit the exam; final admission depends on the exam score." },
    apply: "cursussup.gov.ma",
    source: "Ministère de l'Enseignement supérieur, communiqué 2026 (relayé par la presse)",
  },
  {
    id: "ensa",
    category: "engineering",
    name: { ar: "المدارس الوطنية للعلوم التطبيقية (ENSA)", fr: "Écoles Nationales des Sciences Appliquées (ENSA)", en: "National Schools of Applied Sciences (ENSA)" },
    about: { ar: "مهندس دولة في 5 سنوات، حوالي 12 مدرسة فالمغرب.", fr: "Ingénieur d'État en 5 ans, une douzaine d'écoles au Maroc.", en: "State engineer degree in 5 years, about 12 schools in Morocco." },
    kind: "threshold",
    formula: "75/25",
    cutoffs: { sm: 12, pc: 14, svt: 15, ste: 15, stm: 15, pro: 15 },
    year: 2025,
    note: { ar: "من بعد الانتقاء كاين مباراة كتابية (رياضيات وفيزياء).", fr: "Concours écrit (maths, physique) après la présélection.", en: "Written exam (maths, physics) after pre-selection." },
    apply: "cursussup.gov.ma",
    source: "Seuils ENSA 2025 (cursussup, relevés par concourspret.com / tawjihna.com)",
  },
  {
    id: "ensam",
    category: "engineering",
    name: { ar: "المدارس الوطنية العليا للفنون والمهن (ENSAM)", fr: "ENSAM (Arts et Métiers) Casablanca, Meknès, Rabat", en: "ENSAM (Arts et Métiers) Casablanca, Meknès, Rabat" },
    about: { ar: "مهندس دولة فالميكانيك، الصناعة والطاقة.", fr: "Ingénieur d'État en mécanique, industrie, énergie.", en: "State engineer in mechanics, industry, energy." },
    kind: "threshold",
    formula: "75/25",
    cutoffs: { sm: 12.25, ste: 12.25, stm: 12.25, pc: 16.17, svt: 16.17, pro: 16.17 },
    year: 2025,
    url: "https://ensam-casa.ma",
    apply: "cursussup.gov.ma",
    source: "Seuils ENSAM 2025 (concourspret.com / tawjihna.com)",
  },
  {
    id: "ensck",
    category: "engineering",
    name: { ar: "المدرسة الوطنية العليا للكيمياء بالقنيطرة (ENSC)", fr: "École Nationale Supérieure de Chimie de Kénitra (ENSCK)", en: "National School of Chemistry, Kénitra (ENSCK)" },
    about: { ar: "مهندس فالكيمياء.", fr: "Ingénieur chimiste.", en: "Chemical engineering." },
    kind: "threshold",
    formula: "75/25",
    cutoffs: { sm: 14.5, pc: 16, svt: 17 },
    year: 2025,
    url: "https://www.uit.ac.ma/ecole-nationale-superieure-de-chimie/",
    apply: "cursussup.gov.ma",
    source: "tawjihna.com, comparatif seuils 2025",
  },
  {
    id: "enam",
    category: "engineering",
    name: { ar: "المدرسة الوطنية للفلاحة بمكناس (ENAM)", fr: "École Nationale d'Agriculture de Meknès (ENAM)", en: "National School of Agriculture, Meknès (ENAM)" },
    about: { ar: "مهندس فلاحي.", fr: "Ingénieur agronome.", en: "Agricultural engineer." },
    kind: "threshold",
    formula: "national",
    cutoffs: { sm: 15.61, pc: 16.43, svt: 15.9, agro: 12.02 },
    year: 2024,
    note: { ar: "كتحسب غير بمعدل الامتحان الوطني.", fr: "Calcul sur la note du national uniquement.", en: "Uses the national exam average only." },
    url: "https://www.enameknes.ac.ma",
    source: "tawjihna.com (seuils 2024)",
  },
  {
    id: "iav",
    category: "engineering",
    name: { ar: "معهد الحسن الثاني للزراعة والبيطرة (IAV، APESA)", fr: "IAV Hassan II, cycle APESA", en: "IAV Hassan II (APESA)" },
    about: { ar: "زراعة، بيطرة، طوبوغرافيا، صناعات غذائية.", fr: "Agronomie, vétérinaire, topographie, agroalimentaire.", en: "Agronomy, veterinary, surveying, food industry." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ["sm", "pc", "svt", "agro"],
    url: "https://www.iav.ac.ma",
    source: "Pas de seuil officiel publié",
  },
  {
    id: "encg",
    category: "business",
    name: { ar: "المدارس الوطنية للتجارة والتسيير (ENCG)", fr: "Écoles Nationales de Commerce et de Gestion (ENCG)", en: "National Schools of Business (ENCG)" },
    about: { ar: "5 سنوات، 12 مدرسة. مباراة TAFEM من بعد الانتقاء.", fr: "5 ans, 12 écoles. Concours TAFEM après présélection.", en: "5 years, 12 schools. TAFEM exam after pre-selection." },
    kind: "threshold",
    formula: "75/25",
    cutoffs: { sm: 12, eco: 12, sgc: 12, pc: 14, svt: 14, agro: 14 },
    tracks: ["pro"],
    year: 2025,
    apply: "cursussup.gov.ma",
    source: "Seuils ENCG 2025 (concourspret.com / tawjihna.com)",
  },
  {
    id: "iscae",
    category: "business",
    name: { ar: "المعهد العالي للتجارة وإدارة المقاولات (ISCAE)، الإجازة في التدبير", fr: "ISCAE, Licence fondamentale en gestion (post-bac)", en: "ISCAE, Bachelor in Management (post-bac)" },
    about: { ar: "3 سنوات فالرباط ولا البيضاء. انتقاء ثم امتحان كتابي (إنجليزية، ثقافة عامة، رياضيات) ومقابلة. السن أقل من 21 سنة.", fr: "3 ans à Rabat ou Casablanca. Présélection, écrits (anglais, culture générale, maths) et entretien. Moins de 21 ans.", en: "3 years in Rabat or Casablanca. Pre-selection, written tests (English, general culture, maths) and interview. Under 21." },
    kind: "threshold",
    formula: "75/25",
    cutoffs: { pc: 18.59, ste: 18.44, stm: 18.44, svt: 18.14, sm: 17.66, sgc: 17.39, eco: 17.24 },
    note: { ar: "أعلى العتبات فالمغرب. ما تيأسش، ولكن دير معاها اختيارات أخرى.", fr: "Parmi les seuils les plus hauts du Maroc : gardez d\u2019autres choix en parallèle.", en: "Among the highest cut-offs in Morocco: keep other choices too." },
    year: 2025,
    url: "https://www.groupeiscae.ma",
    source: "tawjihna.com, comparatif seuils 2025",
  },
  {
    id: "ena",
    category: "architecture",
    name: { ar: "المدارس الوطنية للهندسة المعمارية (ENA)", fr: "Écoles Nationales d'Architecture (ENA)", en: "National Schools of Architecture (ENA)" },
    about: { ar: "مهندس معماري في 6 سنوات. 6 مدارس: الرباط، فاس، تطوان، أكادير، مراكش، وجدة.", fr: "Architecte en 6 ans. 6 écoles : Rabat, Fès, Tétouan, Agadir, Marrakech, Oujda.", en: "Architect in 6 years. 6 schools: Rabat, Fès, Tétouan, Agadir, Marrakech, Oujda." },
    kind: "threshold",
    formula: "75/25",
    cutoffs: same(14.61, ["sm", "pc", "svt", "agro", "ste", "stm", "eco", "sgc"]),
    year: 2025,
    note: { ar: "العتبة كتختالف حسب المدينة: وجدة 14.61، تطوان 14.98، مراكش 15.20، فاس 15.22، أكادير 15.27، الرباط 16.04. وخاصك 12/20 على الأقل فالامتحان الجهوي.", fr: "Seuil par école : Oujda 14,61 · Tétouan 14,98 · Marrakech 15,20 · Fès 15,22 · Agadir 15,27 · Rabat 16,04. Il faut aussi au moins 12/20 au régional.", en: "Cut-off by school: Oujda 14.61 · Tétouan 14.98 · Marrakech 15.20 · Fès 15.22 · Agadir 15.27 · Rabat 16.04. Also needs at least 12/20 in the regional exam." },
    apply: "concoursena.ma",
    source: "concourspret.com / orientation-chabab.com (seuils ENA 2025)",
  },
  {
    id: "cpge",
    category: "prep",
    name: { ar: "الأقسام التحضيرية للمدارس العليا (CPGE)", fr: "Classes Préparatoires aux Grandes Écoles (CPGE)", en: "Preparatory classes (CPGE)" },
    about: { ar: "سنتين ديال التحضير لمباريات مدارس المهندسين والتجارة (MP، PSI، TSI، ECS، ECT).", fr: "2 ans de préparation aux concours d'ingénieurs et de commerce (MP, PSI, TSI, ECS, ECT).", en: "2 years preparing for engineering and business school exams (MP, PSI, TSI, ECS, ECT)." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ["sm", "pc", "ste", "stm", "eco", "sgc"],
    note: { ar: "خاص ميزة مستحسن على الأقل (12)، من غير العلوم الرياضية وSTE وSTM. الانتقاء بالملف وعدد المقاعد.", fr: "Mention Assez bien (12) minimum, sauf SM, STE et STM. Sélection sur dossier selon les places.", en: "At least a 12 average (Assez bien), except SM, STE and STM. File selection by available seats." },
    url: "https://www.cpge.ac.ma",
    source: "Guide post-bac AREF Drâa-Tafilalet 2026",
  },
  {
    id: "fst",
    category: "tech",
    name: { ar: "كليات العلوم والتقنيات (FST)", fr: "Facultés des Sciences et Techniques (FST)", en: "Faculties of Science & Technology (FST)" },
    about: { ar: "سلك MIP / BCG / GEGM، ومن بعد إجازة ولا سلك المهندس.", fr: "Tronc commun MIP / BCG / GEGM, puis licence ou cycle ingénieur.", en: "Common core MIP / BCG / GEGM, then degree or engineering cycle." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: SCI,
    note: { ar: "الانتقاء بالملف، والعتبة كتختالف من كلية لكلية.", fr: "Sélection sur dossier, seuil variable selon la FST.", en: "File selection, cut-off varies by FST." },
    apply: "cursussup.gov.ma",
    source: "Sélection sur dossier",
  },
  {
    id: "est",
    category: "tech",
    name: { ar: "المدارس العليا للتكنولوجيا (EST)", fr: "Écoles Supérieures de Technologie (EST)", en: "Higher Schools of Technology (EST)" },
    about: { ar: "دبلوم DUT في سنتين، من بعد إجازة مهنية ممكنة.", fr: "DUT en 2 ans, puis licence professionnelle possible.", en: "2-year DUT diploma, then a professional degree." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ["sm", "pc", "svt", "agro", "ste", "stm", "eco", "sgc", "pro"],
    note: { ar: "الانتقاء بالملف حسب الشعبة المطلوبة.", fr: "Sélection sur dossier selon la filière demandée.", en: "File selection by programme." },
    apply: "cursussup.gov.ma",
    source: "Sélection sur dossier",
  },
  {
    id: "bts",
    category: "tech",
    name: { ar: "شهادة التقني العالي (BTS)", fr: "Brevet de Technicien Supérieur (BTS)", en: "Higher Technician Certificate (BTS)" },
    about: { ar: "سنتين فثانويات تقنية، تخصصات تقنية وتجارية.", fr: "2 ans en lycée technique, spécialités techniques et commerciales.", en: "2 years in technical high schools, technical and business options." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ["sm", "pc", "svt", "agro", "ste", "stm", "eco", "sgc", "arts", "pro"],
    source: "Sélection sur dossier",
  },
  {
    id: "ispits",
    category: "health",
    name: { ar: "المعاهد العليا للمهن التمريضية وتقنيات الصحة (ISPITS)", fr: "Instituts Supérieurs des Professions Infirmières et Techniques de Santé (ISPITS)", en: "Nursing & Health Technology Institutes (ISPITS)" },
    about: { ar: "تمريض، قبالة، ترويض، مختبر، أشعة... 3 سنوات.", fr: "Infirmier, sage-femme, kiné, laboratoire, radiologie… 3 ans.", en: "Nursing, midwifery, physiotherapy, lab, radiology… 3 years." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ["sm", "pc", "svt", "agro"],
    note: { ar: "العتبة كتختالف حسب التخصص والمعهد (غالبا بين 12 و17).", fr: "Seuil variable selon la spécialité et l'institut (souvent entre 12 et 17).", en: "Cut-off varies by specialty and institute (often 12 to 17)." },
    source: "orientation-chabab.com (fourchettes 2026, non officielles)",
  },
  {
    id: "ens",
    category: "teaching",
    name: { ar: "المدارس العليا للأساتذة والتربية والتكوين (ENS / ESEF)", fr: "ENS / ESEF, licences en éducation", en: "Teacher training schools (ENS / ESEF)" },
    about: { ar: "إجازة فالتربية باش تولي أستاذ.", fr: "Licence en éducation pour devenir enseignant.", en: "Education degree to become a teacher." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ALL,
    apply: "cursussup.gov.ma",
    source: "Sélection sur dossier et entretien",
  },
  {
    id: "isic",
    category: "teaching",
    name: { ar: "المعهد العالي للإعلام والاتصال (ISIC)", fr: "Institut Supérieur de l'Information et de la Communication (ISIC)", en: "Journalism & Communication Institute (ISIC)" },
    about: { ar: "صحافة وتواصل، مباراة كتابية وشفوية.", fr: "Journalisme et communication, concours écrit et oral.", en: "Journalism and communication, written and oral exam." },
    kind: "merit",
    formula: "75/25",
    cutoffs: {},
    tracks: ALL,
    source: "Concours",
  },
  {
    id: "arm",
    category: "military",
    name: { ar: "الأكاديمية الملكية العسكرية بمكناس (ARM)", fr: "Académie Royale Militaire de Meknès (ARM)", en: "Royal Military Academy, Meknès (ARM)" },
    about: { ar: "ضابط فالقوات المسلحة الملكية. شروط السن والطول والفحص الطبي.", fr: "Officier des FAR. Conditions d'âge, de taille et visite médicale.", en: "Officer in the Royal Armed Forces. Age, height and medical conditions." },
    kind: "minimum",
    formula: "75/25",
    cutoffs: same(12, ["sm", "pc", "svt", "ste", "stm"]),
    year: 2025,
    note: { ar: "12 هي شرط الترشيح، ومن بعد اختبارات كتابية ورياضية وطبية.", fr: "12 est la condition de candidature, puis épreuves écrites, sportives et médicales.", en: "12 is the minimum to apply, then written, sports and medical tests." },
    apply: "recrutement.far.ma",
    source: "tawjihna.com (conditions de candidature)",
  },
  {
    id: "fs",
    category: "university",
    name: { ar: "كليات العلوم (FS)", fr: "Facultés des Sciences (FS)", en: "Faculties of Science (FS)" },
    about: { ar: "ولوج مفتوح: رياضيات، فيزياء، كيمياء، بيولوجيا، جيولوجيا، معلوميات.", fr: "Accès ouvert : maths, physique, chimie, biologie, géologie, informatique.", en: "Open access: maths, physics, chemistry, biology, geology, CS." },
    kind: "open",
    formula: "75/25",
    cutoffs: {},
    tracks: SCI,
    source: "Accès ouvert",
  },
  {
    id: "fsjes",
    category: "university",
    name: { ar: "كليات العلوم القانونية والاقتصادية والاجتماعية (FSJES)", fr: "Facultés de droit et d'économie (FSJES)", en: "Law & Economics Faculties (FSJES)" },
    about: { ar: "ولوج مفتوح: قانون، اقتصاد وتسيير.", fr: "Accès ouvert : droit, économie et gestion.", en: "Open access: law, economics and management." },
    kind: "open",
    formula: "75/25",
    cutoffs: {},
    tracks: ALL,
    source: "Accès ouvert",
  },
  {
    id: "flsh",
    category: "university",
    name: { ar: "كليات الآداب والعلوم الإنسانية (FLSH)", fr: "Facultés des Lettres et Sciences Humaines (FLSH)", en: "Faculties of Letters & Humanities (FLSH)" },
    about: { ar: "ولوج مفتوح: لغات (إنجليزية، فرنسية، عربية...)، تاريخ، جغرافيا، فلسفة...", fr: "Accès ouvert : langues (anglais, français, arabe…), histoire, géographie, philosophie…", en: "Open access: languages (English, French, Arabic…), history, geography, philosophy…" },
    kind: "open",
    formula: "75/25",
    cutoffs: {},
    tracks: ALL,
    source: "Accès ouvert",
  },
  {
    id: "ofppt",
    category: "tech",
    name: { ar: "التكوين المهني: تقني متخصص (OFPPT)", fr: "OFPPT, Technicien Spécialisé", en: "OFPPT, Specialised Technician" },
    about: { ar: "سنتين، تخصصات بزاف: معلوميات، تسيير، صناعة، سياحة...", fr: "2 ans, nombreuses filières : informatique, gestion, industrie, tourisme…", en: "2 years, many options: IT, management, industry, tourism…" },
    kind: "open",
    formula: "75/25",
    cutoffs: {},
    tracks: ALL,
    url: "https://myway.ac.ma",
    source: "Inscription en ligne, sélection par filière",
  },
];

/** Registration platforms with a homepage that works all year (the bare cursussup.gov.ma host gives 404). */
export const applyLinks: Record<string, string> = {
  "cursussup.gov.ma": "https://www.cursussup.gov.ma/",
};

/** Bac score used by most schools: 75% national + 25% regional. */
export function weightedScore(national: number | null, regional: number | null, formula: Formula): number | null {
  if (national == null) return null;
  if (formula === "national" || regional == null) return national;
  return Math.round((national * 0.75 + regional * 0.25) * 100) / 100;
}
