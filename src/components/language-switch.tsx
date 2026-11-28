"use client";

import { useLocale } from "@/components/locale-provider";

export function LanguageSwitch() {
  const { locale, setLocale } = useLocale();

  return (
    <button
      className="language-switch"
      type="button"
      aria-label={locale === "en" ? "Switch language to Hindi" : "भाषा अंग्रेज़ी में बदलें"}
      onClick={() => setLocale(locale === "en" ? "hi" : "en")}
    >
      {locale === "en" ? "हिन्दी" : "English"}
    </button>
  );
}
