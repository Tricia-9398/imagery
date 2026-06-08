import { dictionaries, type Lang, type DictKey } from "./dictionaries";

export function getLang(searchParams?: URLSearchParams): Lang {
  const lang = searchParams?.get("lang");
  if (lang === "zh") return "zh";
  return "en";
}

export function t(key: DictKey, lang: Lang): string {
  return dictionaries[lang]?.[key] ?? dictionaries.en[key] ?? key;
}
