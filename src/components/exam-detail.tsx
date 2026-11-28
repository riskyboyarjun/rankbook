"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { exams, series } from "@/lib/content";

export function ExamDetail({ slug }: { slug: string }) {
  const exam = exams.find((item) => item.slug === slug);
  if (!exam) return <div className="container content-page"><div className="empty-state"><h1>Exam not found</h1><Link className="button button-primary" href="/exams">Browse all exams</Link></div></div>;
  const examSeries = series.filter((item) => item.exam === exam.name);
  return <div className="container content-page">
    <div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/exams">Exams</Link><span>/</span><span>{exam.name}</span></div><span className="section-kicker">{exam.category}</span><h1>{exam.name}</h1><p>{exam.description}</p><Link className="button button-primary" href={`/test-series?exam=${exam.slug}`}>Explore test series <ArrowRight size={16} /></Link></div>
    <div className="detail-layout exam-detail-layout"><div><section className="content-panel"><span className="section-kicker">EXPLORE THE SUBJECTS</span><h2>Practice by subject</h2><div className="subject-list">{exam.subjects.map((subject) => <div key={subject}><span><BookOpen size={17} /> {subject}</span><CheckCircle2 size={17} /></div>)}</div></section><section className="content-panel"><span className="section-kicker">AVAILABLE PRACTICE</span><h2>Test series</h2>{examSeries.length ? examSeries.map((item) => <div className="related-series" key={item.slug}><div><strong>{item.title}</strong><p>{item.tests} {item.tests === 1 ? "test" : "tests"} · {item.language}</p></div><Link href={`/test-series/${item.slug}`} aria-label={`View ${item.title}`}><ArrowRight size={18} /></Link></div>) : <div className="empty-inline"><p>Test series for this examination are not published yet.</p><Link className="card-link" href="/free-tests">Explore free tests <ArrowRight size={16} /></Link></div>}</section></div><aside className="purchase-panel"><h2>Prepare with RANKBOOK</h2><p>Explore focused practice and review your progress as you prepare.</p><ul><li>Exam-focused practice</li><li>Available in English and Hindi</li><li>Review answers after a test</li></ul><Link className="button button-gold button-full" href="/free-tests">Try a free test <ArrowRight size={16} /></Link></aside></div>
  </div>;
}
