"use client";

import Link from "next/link";
import { BookOpenCheck, Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeSwitch } from "@/components/theme-switch";

export function SiteHeader() {
  const { t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="RANKBOOK home">
          <span className="brand-mark"><BookOpenCheck size={21} strokeWidth={2.2} /></span>
          <span className="brand-name">RANK<span>BOOK</span></span>
          <small>Your Rank, Our Mission.</small>
        </Link>
        <button className="mobile-menu-button" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          <Link className="active" href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/exams" onClick={() => setMenuOpen(false)}>{t("exams")} <span className="nav-chevron">⌄</span></Link>
          <Link href="/test-series" onClick={() => setMenuOpen(false)}>{t("testSeries")}</Link>
          <Link href="/study-material" onClick={() => setMenuOpen(false)}>{t("resources")}</Link>
          <Link href="/current-affairs" onClick={() => setMenuOpen(false)}>Current Affairs</Link>
          <Link href="/about" onClick={() => setMenuOpen(false)}>Blogs</Link>
          <div className="nav-actions">
            <button className="header-search" type="button" aria-label="Search"><Search size={18} /></button>
            <ThemeSwitch />
            <LanguageSwitch />
            <Link className="header-login" href="/login">{t("signIn")}</Link>
            <Link className="header-signup" href="/register">Sign Up</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
