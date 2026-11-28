"use client";

import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { useLocale } from "@/components/locale-provider";

export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="brand brand-light" href="/"><span className="brand-mark"><BookOpenCheck size={20} /></span><span>RANK<span>BOOK</span></span></Link>
          <p>{t("footerCopy")}</p>
        </div>
        <div><h2>{t("footerExplore")}</h2><Link href="/exams">{t("exams")}</Link><Link href="/test-series">{t("testSeries")}</Link><Link href="/free-tests">{t("freeTests")}</Link></div>
        <div><h2>{t("resources")}</h2><Link href="/study-material">{t("materials")}</Link><Link href="/pyq">Previous year questions</Link><Link href="/current-affairs">{t("currentAffairs")}</Link></div>
        <div><h2>{t("footerSupport")}</h2><Link href="/about">{t("about")}</Link><Link href="/contact">{t("contact")}</Link><Link href="/help">{t("help")}</Link></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} RANKBOOK. Independent learning platform.</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link></div></div>
    </footer>
  );
}
