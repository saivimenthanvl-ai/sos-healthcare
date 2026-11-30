import type { FAQBundle } from "@/lib/faq-types";
import en from "./faq/en.json";
import ta from "./faq/ta.json";
import hi from "./faq/hi.json";
import es from "./faq/es.json";
import fr from "./faq/fr.json";
import ar from "./faq/ar.json";
import pl from "./faq/pl.json";
import ru from "./faq/ru.json";
import te from "./faq/te.json";
import ml from "./faq/ml.json";
import pa from "./faq/pa.json";
import bn from "./faq/bn.json";
import kn from "./faq/kn.json";
import sr from "./faq/sr.json";
import hr from "./faq/hr.json";
import nl from "./faq/nl.json";
import asLang from "./faq/as.json";
import pt from "./faq/pt.json";
import fa from "./faq/fa.json";
import zhHans from "./faq/zh-Hans.json";
import ja from "./faq/ja.json";
import ko from "./faq/ko.json";
import it from "./faq/it.json";
import mr from "./faq/mr.json";
import zhHant from "./faq/zh-Hant.json";

export const FAQ_BUNDLES: Record<string, FAQBundle> = {
  en,
  ta,
  hi,
  es,
  fr,
  ar,
  pl,
  ru,
  te,
  ml,
  pa,
  bn,
  kn,
  sr,
  hr,
  nl,
  as: asLang,
  pt,
  fa,
  "zh-Hans": zhHans,
  ja,
  ko,
  it,
  mr,
  "zh-Hant": zhHant,
};

export function getFaqBundle(lang: string): FAQBundle {
  return FAQ_BUNDLES[lang] || FAQ_BUNDLES.en;
}
