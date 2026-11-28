"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Locale = "en" | "hi";
type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: keyof typeof messages.en) => string };

const messages = {
  en: {
    exams: "Exams", testSeries: "Test Series", resources: "Study Resources", pricing: "Pricing", signIn: "Sign in",
    tagline: "India's Complete Exam Preparation Platform", heroTitle: "Prepare smarter. Score higher. Get your rank.",
    heroCopy: "Test Series  |  Study Notes  |  PYQ  |  Current Affairs  |  Performance",
    findExam: "Find your exam", freeTests: "Explore free tests", popular: "Popular exams",
    startFree: "Start a free test", browseAll: "Browse all", explore: "Explore exams",
    howTitle: "Make every practice session count", how1: "Choose your exam", how2: "Practice with purpose", how3: "Learn from your results",
    howCopy: "A clear routine helps you focus on the next step—not just the score.",
    trustTitle: "Preparation that puts students first", trust1: "Practice that fits your exam", trust2: "Learn in your language", trust3: "Understand your progress",
    trustCopy1: "Find relevant tests organized around your chosen examination.", trustCopy2: "Choose English or Hindi for the interface and available study content.", trustCopy3: "Review answers and see where your next effort can make a difference.",
    freeLabel: "Free to try", tests: "tests", viewDetails: "View details", learnMore: "Learn more", footerCopy: "Practice with purpose. Progress at your pace.",
    footerExplore: "Explore", footerSupport: "Support", about: "About RANKBOOK", contact: "Contact", help: "Help centre",
    allExams: "All exams", searchPlaceholder: "Search exams, e.g. SSC CGL or UPSC", noResults: "No exams match your search.",
    dashboard: "Dashboard", myExams: "My exams", results: "Results & analytics", materials: "Study materials", currentAffairs: "Current affairs",
    profile: "Profile", orders: "Orders", support: "Support", welcome: "Welcome back", continueLearning: "Continue your preparation",
    admin: "Admin", overview: "Overview", questions: "Questions", adminTests: "Tests", students: "Students", payments: "Payments",
  },
  hi: {
    exams: "परीक्षाएँ", testSeries: "टेस्ट सीरीज़", resources: "अध्ययन सामग्री", pricing: "मूल्य", signIn: "साइन इन",
    tagline: "आपकी रैंक, हमारा लक्ष्य।", heroTitle: "अपनी अगली परीक्षा की तैयारी योजना के साथ करें।",
    heroCopy: "सुव्यवस्थित टेस्ट दें, हर परिणाम से सीखें और अपनी गति से आत्मविश्वास बढ़ाएँ।",
    findExam: "अपनी परीक्षा खोजें", freeTests: "मुफ़्त टेस्ट देखें", popular: "लोकप्रिय परीक्षाएँ",
    startFree: "मुफ़्त टेस्ट शुरू करें", browseAll: "सभी देखें", explore: "परीक्षाएँ देखें",
    howTitle: "हर अभ्यास सत्र को उपयोगी बनाएँ", how1: "अपनी परीक्षा चुनें", how2: "लक्ष्य के साथ अभ्यास करें", how3: "परिणामों से सीखें",
    howCopy: "एक स्पष्ट दिनचर्या आपको केवल अंक नहीं, अगले कदम पर ध्यान देने में मदद करती है।",
    trustTitle: "छात्रों को प्राथमिकता देने वाली तैयारी", trust1: "परीक्षा के अनुसार अभ्यास", trust2: "अपनी भाषा में सीखें", trust3: "अपनी प्रगति समझें",
    trustCopy1: "अपनी चुनी हुई परीक्षा के अनुसार टेस्ट खोजें।", trustCopy2: "इंटरफ़ेस और उपलब्ध अध्ययन सामग्री के लिए हिंदी या अंग्रेज़ी चुनें।", trustCopy3: "उत्तर देखें और समझें कि आगे कहाँ मेहनत करनी है।",
    freeLabel: "मुफ़्त", tests: "टेस्ट", viewDetails: "विवरण देखें", learnMore: "और जानें", footerCopy: "लक्ष्य के साथ अभ्यास करें। अपनी गति से आगे बढ़ें।",
    footerExplore: "देखें", footerSupport: "सहायता", about: "रैंकबुक के बारे में", contact: "संपर्क", help: "सहायता केंद्र",
    allExams: "सभी परीक्षाएँ", searchPlaceholder: "परीक्षा खोजें, जैसे SSC CGL या UPSC", noResults: "आपकी खोज से कोई परीक्षा नहीं मिली।",
    dashboard: "डैशबोर्ड", myExams: "मेरी परीक्षाएँ", results: "परिणाम और विश्लेषण", materials: "अध्ययन सामग्री", currentAffairs: "समसामयिकी",
    profile: "प्रोफ़ाइल", orders: "ऑर्डर", support: "सहायता", welcome: "वापस स्वागत है", continueLearning: "अपनी तैयारी जारी रखें",
    admin: "एडमिन", overview: "अवलोकन", questions: "प्रश्न", adminTests: "टेस्ट", students: "छात्र", payments: "भुगतान",
  },
} as const;

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("rankbook-locale");
    const cookie = document.cookie.split("; ").find((item) => item.startsWith("rankbook-locale="))?.split("=")[1];
    // Restore the persisted preference after hydration to keep server and client markup aligned.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "hi" || saved === "en") setLocaleState(saved);
    else if (cookie === "hi" || cookie === "en") setLocaleState(cookie);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LocaleContextValue>(() => ({
    locale,
    setLocale(nextLocale) {
      setLocaleState(nextLocale);
      window.localStorage.setItem("rankbook-locale", nextLocale);
      document.cookie = `rankbook-locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    },
    t(key) {
      return messages[locale][key];
    },
  }), [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used within LocaleProvider");
  return context;
}
