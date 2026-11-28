"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Clock3, FileText, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { currentAffairs, examCategories, exams, series } from "@/lib/content";
import { CheckoutButton } from "@/components/checkout-button";

function PageIntro({ eyebrow, title, copy, breadcrumb = "Home" }: { eyebrow: string; title: string; copy: string; breadcrumb?: string }) {
  return <div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{breadcrumb}</span></div><span className="section-kicker">{eyebrow}</span><h1>{title}</h1><p>{copy}</p></div>;
}

export function ExamBrowser() {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const filtered = useMemo(() => exams.filter((exam) => `${exam.name} ${exam.category}`.toLowerCase().includes(query.toLowerCase()) && (category === "All" || exam.category === category)), [query, category]);

  return <div className="container content-page">
    <PageIntro eyebrow="FIND YOUR DIRECTION" title="Explore exams" copy="Browse exam preparation options and find a practice path that fits your goal." breadcrumb="Exams" />
    <div className="catalog-controls"><label className="catalog-search"><Search size={18} /><span className="sr-only">Search exams</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} /></label><label className="catalog-filter"><SlidersHorizontal size={17} /><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="All">All categories</option>{examCategories.map((item) => <option key={item.name}>{item.name}</option>)}</select></label></div>
    <p className="result-count">{filtered.length} examinations</p>
    {filtered.length ? <div className="catalog-grid">{filtered.map((exam) => <Link className="catalog-card" href={`/exams/${exam.slug}`} key={exam.slug}><span className="catalog-card-kicker">{exam.category}</span><h2>{exam.name}</h2><p>{exam.description}</p><span className="card-link">{t("viewDetails")} <ArrowRight size={16} /></span></Link>)}</div> : <div className="empty-state"><Search size={26} /><h2>{t("noResults")}</h2><button className="button button-secondary" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></div>}
  </div>;
}

export function SeriesBrowser({ freeOnly = false }: { freeOnly?: boolean }) {
  const [filter, setFilter] = useState("All");
  const rows = series.filter((item) => (!freeOnly || item.free) && (filter === "All" || item.exam === filter));
  const title = freeOnly ? "Free practice tests" : "Test series";
  return <div className="container content-page">
    <PageIntro eyebrow="PRACTICE WITH PURPOSE" title={title} copy="Compare available practice options by exam, language, and access type before you begin." breadcrumb={title} />
    <div className="catalog-controls"><label className="catalog-filter"><SlidersHorizontal size={17} /><span className="sr-only">Filter by exam</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="All">All exams</option>{Array.from(new Set(series.map((item) => item.exam))).map((exam) => <option key={exam}>{exam}</option>)}</select></label><p className="result-count">{rows.length} {rows.length === 1 ? "series" : "series"} available</p></div>
    {rows.length ? <div className="catalog-grid">{rows.map((item) => <article className="catalog-card series-page-card" key={item.slug}><span className={item.free ? "pill pill-free" : "pill pill-paid"}>{item.free ? "Free" : "Paid series"}</span><span className="catalog-card-kicker">{item.exam}</span><h2>{item.title}</h2><p>{item.description}</p><div className="series-meta"><span><BookOpen size={16} /> {item.tests} tests</span><span><Clock3 size={16} /> {item.language}</span></div><div className="series-price">{item.free ? "Free" : `₹${item.price}`}<Link href={`/test-series/${item.slug}`} className="button button-primary button-small">{item.free ? "Try free test" : "View details"} <ArrowRight size={15} /></Link></div></article>)}</div> : <div className="empty-state"><h2>No series found</h2><p>Try a different exam filter.</p></div>}
  </div>;
}

export function SeriesDetail({ slug }: { slug: string }) {
  const item = series.find((row) => row.slug === slug);
  if (!item) return <div className="container content-page"><div className="empty-state"><h1>Series not found</h1><Link className="button button-primary" href="/test-series">Browse test series</Link></div></div>;
  return <div className="container content-page"><PageIntro eyebrow={item.exam} title={item.title} copy={item.description} breadcrumb="Test series" /><div className="detail-layout"><div><section className="content-panel"><h2>What’s included</h2><p>{item.tests} {item.tests === 1 ? "practice test" : "practice tests"} in {item.language}. Review your answers and build a steady study routine.</p><div className="detail-facts"><span><BookOpen size={18} /> {item.tests} tests</span><span><FileText size={18} /> Single-select practice</span><span>{item.language}</span></div></section><section className="content-panel"><h2>Before you begin</h2><p>Read the test instructions carefully. Your test timer and submitted answers are managed by the server.</p></section></div><aside className="purchase-panel"><span className={item.free ? "pill pill-free" : "pill pill-paid"}>{item.free ? "Free access" : "One-time purchase"}</span><div className="purchase-price">{item.free ? "₹0" : `₹${item.price}`}</div><p>{item.free ? "Start a sample test at no cost." : "Access details and validity are shown before checkout."}</p>{item.free ? <Link className="button button-gold button-full" href={`/app/tests/${item.slug}/instructions`}>Start free test <ArrowRight size={17} /></Link> : item.slug === "upsc-practice-pack" ? <CheckoutButton productSlug={item.slug} /> : <p className="checkout-message">Checkout for this series is not yet available.</p>}<small>Independent learning platform. No exam-body affiliation implied.</small></aside></div></div>;
}

export function CurrentAffairsList() {
  return <div className="container content-page"><PageIntro eyebrow="STAY INFORMED" title="Current affairs" copy="Short, structured reading to support your regular revision." breadcrumb="Current affairs" /><div className="article-list">{currentAffairs.map((item) => <article className="article-row" key={item.slug}><div className="article-date">{item.date}</div><div><span className="catalog-card-kicker">{item.category}</span><h2>{item.title}</h2><p>{item.summary}</p><Link className="card-link" href={`/current-affairs/${item.slug}`}>Read article <ArrowRight size={16} /></Link></div></article>)}</div></div>;
}
