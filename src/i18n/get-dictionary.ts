import "server-only";
import type { Locale } from "./config";
import fr from "./dictionaries/fr";
import en from "./dictionaries/en";
import ar from "./dictionaries/ar";

const dictionaries = { fr, en, ar };

export function getDictionary(locale: Locale) {
  return dictionaries[locale];
}

export type { Dictionary } from "./dictionaries/fr";
