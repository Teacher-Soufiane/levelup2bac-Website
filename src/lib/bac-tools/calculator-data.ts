/**
 * Moroccan bac general average.
 * Schooled candidates: 25% regional exam (1st year) + 25% continuous assessment + 50% national exam.
 * Free candidates:     25% regional exam + 75% national exam.
 * Admission average used by most post-bac schools: 75% national + 25% regional.
 *
 * Subject coefficients come from the official exam framework table (relayed by tawjihnet.net),
 * as in Teacher Soufiane's original calculator. Only the coefficients that a calculation
 * needs are kept: the national exam subjects (both modes) and the regional exam subjects
 * (free candidates; schooled candidates enter one final regional mark).
 */
import type { L10n, TrackId } from "./orientation-data";

export type Mode = "schooled" | "free";
export type Part = "regional" | "continuous" | "national";

export const weights: Record<Mode, Partial<Record<Part, number>>> = {
  schooled: { regional: 0.25, continuous: 0.25, national: 0.5 },
  free: { regional: 0.25, national: 0.75 },
};
export const admissionWeights = { regional: 0.25, national: 0.75 };

export const subjects = {
  ar: { ar: "اللغة العربية", fr: "Arabe", en: "Arabic" },
  fr: { ar: "اللغة الفرنسية", fr: "Français", en: "French" },
  en: { ar: "اللغة الإنجليزية", fr: "Anglais", en: "English" },
  islamic: { ar: "التربية الإسلامية", fr: "Éducation islamique", en: "Islamic education" },
  hg: { ar: "التاريخ والجغرافيا", fr: "Histoire-géographie", en: "History & geography" },
  philo: { ar: "الفلسفة", fr: "Philosophie", en: "Philosophy" },
  math: { ar: "الرياضيات", fr: "Mathématiques", en: "Mathematics" },
  pc: { ar: "الفيزياء والكيمياء", fr: "Physique-chimie", en: "Physics & chemistry" },
  svt: { ar: "علوم الحياة والأرض", fr: "SVT", en: "Life & earth sciences" },
  si: { ar: "علوم المهندس", fr: "Sciences de l'ingénieur", en: "Engineering sciences" },
  plants: { ar: "العلوم النباتية والحيوانية", fr: "Sciences végétales et animales", en: "Plant & animal sciences" },
  langSci: { ar: "علوم اللغة", fr: "Sciences de la langue", en: "Language sciences" },
  lit: { ar: "الأدب", fr: "Littérature", en: "Literature" },
  tafsir: { ar: "التفسير والحديث", fr: "Exégèse et hadith", en: "Tafsir & hadith" },
  fiqh: { ar: "الفقه والأصول", fr: "Fiqh et usul", en: "Fiqh & usul" },
  faraid: { ar: "الفرائض والتوقيت", fr: "Faraïd et tawqit", en: "Faraid & timekeeping" },
  acc: { ar: "المحاسبة والرياضيات المالية", fr: "Comptabilité et maths financières", en: "Accounting & financial maths" },
  ecoStat: { ar: "الاقتصاد العام والإحصاء", fr: "Économie générale et statistiques", en: "General economics & statistics" },
  org: { ar: "الاقتصاد والتنظيم الإداري للمقاولات", fr: "Économie et organisation des entreprises", en: "Business economics & organisation" },
  artsComm: { ar: "فن تصميم التواصل والوسائط المتعددة", fr: "Design de communication et multimédia", en: "Communication & multimedia design" },
  artsEnv: { ar: "فن تصميم المحيط", fr: "Design d'environnement", en: "Environment design" },
  artsProd: { ar: "فن تصميم المنتوج", fr: "Design de produit", en: "Product design" },
} satisfies Record<string, L10n>;
export type SubjectId = keyof typeof subjects;

type Coefs = [SubjectId, number][];
export type Path = {
  id: string;
  name: L10n;
  /** Track id in the post-bac chances finder. */
  finderTrack: TrackId;
  regional: Coefs;
  national: Coefs;
};
export type Track = { id: string; name: L10n; paths: Path[] };

const EXP_REGIONAL: Coefs = [["ar", 2], ["fr", 4], ["islamic", 2], ["hg", 2]];
const LETTERS_REGIONAL: Coefs = [["fr", 4], ["math", 1], ["islamic", 2]];
const ECON_REGIONAL: Coefs = [["ar", 2], ["fr", 3], ["islamic", 2], ["hg", 3]];
const STE_REGIONAL: Coefs = [["ar", 2], ["fr", 4], ["islamic", 2]];
const STE_NAT: Coefs = [["math", 7], ["pc", 5], ["si", 8], ["philo", 2], ["en", 2]];

export const tracks: Track[] = [
  {
    id: "math",
    name: { ar: "العلوم الرياضية", fr: "Sciences Mathématiques", en: "Mathematical sciences" },
    paths: [
      { id: "a", name: { ar: "مسلك العلوم الرياضية (أ)", fr: "Sciences Maths A", en: "Maths sciences A" }, finderTrack: "sm", regional: EXP_REGIONAL, national: [["math", 9], ["pc", 7], ["svt", 3], ["philo", 2], ["en", 2]] },
      { id: "b", name: { ar: "مسلك العلوم الرياضية (ب)", fr: "Sciences Maths B", en: "Maths sciences B" }, finderTrack: "sm", regional: EXP_REGIONAL, national: [["math", 9], ["pc", 7], ["si", 3], ["philo", 2], ["en", 2]] },
    ],
  },
  {
    id: "experimental",
    name: { ar: "العلوم التجريبية", fr: "Sciences Expérimentales", en: "Experimental sciences" },
    paths: [
      { id: "pc", name: { ar: "مسلك العلوم الفيزيائية", fr: "Sciences Physiques (PC)", en: "Physics & chemistry (PC)" }, finderTrack: "pc", regional: EXP_REGIONAL, national: [["math", 7], ["pc", 7], ["svt", 5], ["philo", 2], ["en", 2]] },
      { id: "svt", name: { ar: "مسلك علوم الحياة والأرض", fr: "Sciences de la Vie et de la Terre (SVT)", en: "Life & earth sciences (SVT)" }, finderTrack: "svt", regional: EXP_REGIONAL, national: [["math", 7], ["pc", 5], ["svt", 7], ["philo", 2], ["en", 2]] },
      { id: "agri", name: { ar: "مسلك العلوم الزراعية", fr: "Sciences Agronomiques", en: "Agronomic sciences" }, finderTrack: "agro", regional: EXP_REGIONAL, national: [["math", 7], ["pc", 5], ["svt", 5], ["philo", 2], ["en", 2], ["plants", 5]] },
    ],
  },
  {
    id: "ste",
    name: { ar: "العلوم والتكنولوجيات", fr: "Sciences et Technologies", en: "Sciences & technologies" },
    paths: [
      { id: "elec", name: { ar: "مسلك العلوم والتكنولوجيات الكهربائية", fr: "STE (électriques)", en: "STE (electrical)" }, finderTrack: "ste", regional: STE_REGIONAL, national: STE_NAT },
      { id: "mech", name: { ar: "مسلك العلوم والتكنولوجيات الميكانيكية", fr: "STM (mécaniques)", en: "STM (mechanical)" }, finderTrack: "stm", regional: STE_REGIONAL, national: STE_NAT },
    ],
  },
  {
    id: "econ",
    name: { ar: "العلوم الاقتصادية والتدبير", fr: "Sciences Économiques et Gestion", en: "Economics & management" },
    paths: [
      { id: "eco", name: { ar: "مسلك العلوم الاقتصادية", fr: "Sciences Économiques", en: "Economics" }, finderTrack: "eco", regional: ECON_REGIONAL, national: [["math", 4], ["acc", 4], ["ecoStat", 6], ["org", 3], ["philo", 2], ["en", 2]] },
      { id: "acct", name: { ar: "مسلك علوم التدبير المحاسباتي", fr: "Sciences de Gestion Comptable", en: "Accounting management" }, finderTrack: "sgc", regional: ECON_REGIONAL, national: [["math", 4], ["acc", 6], ["ecoStat", 3], ["org", 6], ["philo", 2], ["en", 2]] },
    ],
  },
  {
    id: "letters",
    name: { ar: "الآداب والعلوم الإنسانية", fr: "Lettres et Sciences Humaines", en: "Letters & humanities" },
    paths: [
      { id: "arts", name: { ar: "مسلك الآداب", fr: "Lettres", en: "Letters" }, finderTrack: "lettres", regional: LETTERS_REGIONAL, national: [["ar", 4], ["en", 4], ["hg", 3], ["philo", 3]] },
      { id: "humanities", name: { ar: "مسلك العلوم الإنسانية", fr: "Sciences Humaines", en: "Human sciences" }, finderTrack: "sh", regional: LETTERS_REGIONAL, national: [["ar", 3], ["en", 3], ["hg", 4], ["philo", 4]] },
    ],
  },
  {
    id: "sharia",
    name: { ar: "العلوم الشرعية", fr: "Sciences de la Charia", en: "Sharia sciences" },
    paths: [
      { id: "arabic", name: { ar: "مسلك اللغة العربية", fr: "Langue arabe", en: "Arabic language" }, finderTrack: "charia", regional: [["math", 1], ["fr", 3], ["hg", 3]], national: [["langSci", 4], ["lit", 5], ["tafsir", 4], ["en", 2], ["philo", 2]] },
      { id: "sharia", name: { ar: "مسلك العلوم الشرعية", fr: "Sciences de la Charia", en: "Sharia sciences" }, finderTrack: "charia", regional: [["fr", 3], ["hg", 2], ["langSci", 2], ["faraid", 2]], national: [["lit", 4], ["tafsir", 5], ["fiqh", 5], ["en", 2], ["philo", 2]] },
    ],
  },
  {
    id: "arts",
    name: { ar: "الفنون التطبيقية", fr: "Arts Appliqués", en: "Applied arts" },
    paths: [
      { id: "main", name: { ar: "الفنون التطبيقية", fr: "Arts Appliqués", en: "Applied arts" }, finderTrack: "arts", regional: [["math", 2], ["fr", 4], ["islamic", 2], ["ar", 2]], national: [["en", 2], ["philo", 2], ["artsComm", 8], ["artsEnv", 5], ["artsProd", 5]] },
    ],
  },
];

export type Tier = { min: number; name: L10n; tone: "t1" | "t2" | "t3" | "t4" | "t5" };
/** Sorted from highest. Rattrapage: failed the normal session with an average of at least 7/20. */
export const tiers: Tier[] = [
  { min: 16, name: { ar: "حسن جدا", fr: "Très bien", en: "Very good (Très bien)" }, tone: "t1" },
  { min: 14, name: { ar: "حسن", fr: "Bien", en: "Good (Bien)" }, tone: "t2" },
  { min: 12, name: { ar: "مستحسن", fr: "Assez bien", en: "Fairly good (Assez bien)" }, tone: "t3" },
  { min: 10, name: { ar: "مقبول", fr: "Passable", en: "Pass (Passable)" }, tone: "t4" },
  { min: 7, name: { ar: "الدورة الاستدراكية", fr: "Session de rattrapage", en: "Resit session" }, tone: "t3" },
  { min: 0, name: { ar: "يكرر", fr: "Redoublement", en: "Repeat the year" }, tone: "t5" },
];
export const tierFor = (g: number) => tiers.find((t) => g >= t.min) ?? tiers[tiers.length - 1];

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Accepts "12.5", "12,5" and Arabic-Indic digits. Returns null when empty/invalid/out of 0-20. */
export function parseMark(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  s = s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٫,،]/g, ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = parseFloat(s);
  return n >= 0 && n <= 20 ? n : null;
}

export function weightedAverage(marks: (number | null)[], coefs: Coefs): number | null {
  let sum = 0;
  let w = 0;
  for (let i = 0; i < coefs.length; i++) {
    const m = marks[i];
    if (m == null) return null;
    sum += m * coefs[i][1];
    w += coefs[i][1];
  }
  return w ? sum / w : null;
}
