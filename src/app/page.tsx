"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, BarChart3, BookOpen, CalendarDays, CheckCircle2, ChevronRight, Clock3, Facebook, FileText, GraduationCap, Infinity, Instagram, Library, Newspaper, Send, ShieldCheck, Sparkles, Target, Users, Video, Youtube } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { examCategories, exams, series } from "@/lib/content";

export default function HomePage() {
  const { t, locale } = useLocale();
  const [examCategory, setExamCategory] = useState("SSC");
  const [mentorCategory, setMentorCategory] = useState("All Subjects");
  const [showAllExams, setShowAllExams] = useState(false);
  const [uploadedTrending, setUploadedTrending] = useState<Array<{ id: string; slug: string; title: string; exam: string; testCount: number; accessType: string }>>([]);
  useEffect(() => {
    let active = true;
    fetch("/api/v1/test-series")
      .then((response) => response.ok ? response.json() : Promise.resolve({ series: [] }))
      .then((data: { series?: typeof uploadedTrending }) => {
        if (active) setUploadedTrending(data.series ?? []);
      })
      .catch(() => {
        if (active) setUploadedTrending([]);
      });
    return () => { active = false; };
  }, []);

  const examCategoryTabs = [
    "Board",
    "Study Abroad",
    "UPSC",
    "SSC",
    "State PSC",
    "Teaching",
    "Railways",
    "Defence",
    "Banking",
    "Engineering",
  ];

  const examChoices = [
    { name: "SSC CGL", category: "SSC", tone: "red" },
    { name: "SSC CHSL", category: "SSC", tone: "red" },
    { name: "SSC", category: "SSC", tone: "red" },
    { name: "SSC MTS", category: "SSC", tone: "red" },
    { name: "SSC JE", category: "SSC", tone: "red" },
    { name: "SSC GD", category: "SSC", tone: "red" },
    { name: "BSSC", category: "State PSC", tone: "blue" },
    { name: "JSSC", category: "State PSC", tone: "green" },
    { name: "UPSC CSE", category: "UPSC", tone: "navy" },
    { name: "UPPSC", category: "State PSC", tone: "navy" },
    { name: "BPSC", category: "State PSC", tone: "navy" },
    { name: "RPSC", category: "State PSC", tone: "navy" },
    { name: "RRB NTPC", category: "Railways", tone: "green" },
    { name: "RRB ALP", category: "Railways", tone: "green" },
    { name: "CTET", category: "Teaching", tone: "gold" },
    { name: "UPTET", category: "Teaching", tone: "gold" },
    { name: "NDA", category: "Defence", tone: "green" },
    { name: "CDS", category: "Defence", tone: "green" },
    { name: "AFCAT", category: "Defence", tone: "blue" },
    { name: "SBI PO", category: "Banking", tone: "blue" },
    { name: "IBPS PO", category: "Banking", tone: "blue" },
    { name: "RBI Grade B", category: "Banking", tone: "navy" },
    { name: "JEE Main", category: "Engineering", tone: "purple" },
    { name: "GATE", category: "Engineering", tone: "purple" },
    { name: "CBSE", category: "Board", tone: "blue" },
    { name: "Bihar Board", category: "Board", tone: "red" },
    { name: "IELTS", category: "Study Abroad", tone: "purple" },
    { name: "GRE", category: "Study Abroad", tone: "blue" },
  ];

  const visibleExamChoices = examChoices
    .filter((exam) => exam.category === examCategory)
    .slice(0, showAllExams ? 20 : 8);

  const uploadedBySlug = new Set(uploadedTrending.map((item) => item.slug));
  const trendingSeries = [
    ...uploadedTrending.map((item) => ({
      slug: item.slug,
      title: item.title,
      exam: item.exam,
      tests: Number(item.testCount) || 0,
      free: item.accessType === "free",
      rating: 4.5,
      attempts: undefined as number | undefined,
      language: "English & Hindi",
    })),
    ...series
      .filter((item) => item.trending && !uploadedBySlug.has(item.slug))
      .map((item) => ({
        slug: item.slug,
        title: item.title,
        exam: item.exam,
        tests: item.tests,
        free: item.free,
        rating: item.rating,
        attempts: item.attempts,
        language: item.language,
      })),
  ].slice(0, 8);

  const mentorCategories = ["All Subjects", "Quantitative Aptitude", "Reasoning", "English", "General Knowledge", "Science"];
  const mentors = [
    { name: "Dr. Ananya Sharma", subject: "General Knowledge", category: "UPSC", experience: "8 years", rating: "4.9", sessions: "1.2k", initials: "AS", tone: "blue", availability: "Available today" },
    { name: "Rahul Verma", subject: "Quantitative Aptitude", category: "SSC", experience: "7 years", rating: "4.8", sessions: "980", initials: "RV", tone: "gold", availability: "Next: 5:30 PM" },
    { name: "Priya Singh", subject: "English", category: "Banking", experience: "6 years", rating: "4.9", sessions: "860", initials: "PS", tone: "green", availability: "Available today" },
    { name: "Aditya Kumar", subject: "Reasoning", category: "Railways", experience: "9 years", rating: "4.7", sessions: "1.4k", initials: "AK", tone: "navy", availability: "Next: 7:00 PM" },
    { name: "Neha Gupta", subject: "Science", category: "Teaching", experience: "5 years", rating: "4.8", sessions: "720", initials: "NG", tone: "purple", availability: "Available tomorrow" },
  ];
  const visibleMentors = mentorCategory === "All Subjects"
    ? mentors
    : mentors.filter((mentor) => mentor.subject === mentorCategory);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid reference-hero">
          <div className="hero-copy">
            <div className="reference-eyebrow">{t("tagline")}</div>
            <h1>
              <span>Prepare Smarter.</span>
              <span>Score Higher.</span>
              <strong>Get Your Rank.</strong>
            </h1>
            <p className="reference-description">{t("heroCopy")}</p>
            <div className="reference-actions">
              <Link className="reference-primary" href="/test-series">Explore Test Series <ArrowRight size={18} /></Link>
              <Link className="reference-secondary" href="/free-tests">Start Free Test</Link>
            </div>
          </div>
          <div className="reference-person" aria-label="Student preparing for an exam">
            <div className="person-arch" />
            <img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=700&q=88" alt="Student preparing for competitive exams" />
            <div className="person-feature person-feature-exam"><span>👑</span><strong>Real Exam<br />Experience</strong></div>
            <div className="person-feature person-feature-analytics"><BarChart3 size={22} /><strong>Detailed<br />Analytics</strong></div>
            <div className="person-feature person-feature-practice"><BookOpen size={22} /><strong>Topic-wise<br />Practice</strong></div>
            <div className="person-feature person-feature-rank"><span>⚡</span><strong>Rank<br />Improvement</strong></div>
          </div>
          <div className="reference-promo">
            <div className="promo-heading">Join <strong>RANKBOOK</strong><br />Test Series</div>
            <div className="promo-trophy" aria-hidden="true">🏆</div>
            <ul>
              <li><CheckCircle2 size={18} /> Real Exam Pattern</li>
              <li><CheckCircle2 size={18} /> All India Ranking</li>
              <li><CheckCircle2 size={18} /> Detailed Solutions</li>
            </ul>
            <Link href="/test-series">View Test Series <ArrowRight size={16} /></Link>
          </div>
        </div>
        <div className="container reference-stats">
          <div><Users size={25} /><strong>5L+<small>Students</small></strong></div>
          <div><FileText size={25} /><strong>10K+<small>Mock Tests</small></strong></div>
          <div><Library size={25} /><strong>50K+<small>Practice MCQs</small></strong></div>
          <div><span className="stats-trophy">🏆</span><strong>100+<small>Exams Covered</small></strong></div>
          <Link href="/current-affairs"><Newspaper size={25} /><strong>Daily Current Affairs<small>Stay updated with exam-relevant news</small></strong><ArrowRight size={20} /></Link>
        </div>
      </section>

      <section className="exam-choice-section">
        <div className="container">
          <h2 className="exam-choice-title">{locale === "hi" ? "अपनी परीक्षा चुनें" : "Choose your exam"}</h2>
          <div className="exam-category-row" role="tablist" aria-label="Exam categories">
            {examCategoryTabs.map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={examCategory === category}
                className={`exam-category-tab${examCategory === category ? " active" : ""}`}
                key={category}
                onClick={() => {
                  setExamCategory(category);
                  setShowAllExams(false);
                }}
              >
                {category}
              </button>
            ))}
            <button type="button" className="exam-category-next" aria-label="Show more categories">
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="exam-choice-grid">
            {visibleExamChoices.map((exam) => {
              const matchingExam = exams.find((item) => item.name === exam.name);
              const href = matchingExam ? `/exams/${matchingExam.slug}` : "/exams";
              return (
                <Link className="exam-choice-card" href={href} key={exam.name}>
                  <span className={`exam-choice-badge ${exam.tone}`} aria-hidden="true">
                    <span>{exam.name.split(" ").map((word) => word[0]).join("").slice(0, 3)}</span>
                  </span>
                  <strong>{exam.name}</strong>
                </Link>
              );
            })}
          </div>

          {examChoices.filter((exam) => exam.category === examCategory).length > 8 && (
            <button
              type="button"
              className="exam-choice-more"
              onClick={() => setShowAllExams((current) => !current)}
            >
              {showAllExams ? "View Less" : "View 20 More"}
            </button>
          )}
        </div>
      </section>

      <section className="section section-categories">
        <div className="container">
          <div className="section-heading"><div><span className="section-kicker">{locale === "hi" ? "अपनी दिशा चुनें" : "FIND YOUR DIRECTION"}</span><h2>{t("popular")}</h2></div><Link className="text-link" href="/exams">{t("browseAll")} <ArrowRight size={16} /></Link></div>
          <div className="category-grid">{examCategories.map((category, index) => <Link className="category-card" href={`/exams?category=${encodeURIComponent(category.name)}`} key={category.name}><span className="category-number">{category.icon}</span><span className="category-title">{locale === "hi" && index === 0 ? "सिविल सेवाएँ" : locale === "hi" && index === 2 ? "बैंकिंग" : locale === "hi" && index === 4 ? "शिक्षण" : category.name}</span><span className="category-description">{category.description}</span><span className="category-arrow"><ArrowRight size={17} /></span></Link>)}</div>
        </div>
      </section>

      <section className="trending-section">
        <div className="container">
          <div className="trending-heading">
            <h2>{locale === "hi" ? "ट्रेंडिंग टेस्ट सीरीज़" : "Trending Test Series"}</h2>
            <Link className="text-link" href="/test-series">{locale === "hi" ? "सभी सीरीज़ देखें" : "View all"} <ArrowRight size={16} /></Link>
          </div>
          <div className="trending-grid">
            {trendingSeries.map((item, index) => (
              <article className="trending-card" key={item.slug}>
                <div className="trending-card-top">
                  <span className={`trending-emblem trending-emblem-${index % 4}`} aria-hidden="true">
                    {item.exam.includes("SSC") ? "SSC" : item.exam.includes("Rail") ? "RRB" : item.exam.includes("Bihar") || item.exam.includes("BPSC") ? "BPSC" : item.exam.includes("UPSC") ? "UPSC" : "TEST"}
                  </span>
                  <span className="trending-category">{item.exam}</span>
                </div>
                <h3>{item.title}</h3>
                <div className="trending-meta">
                  <span><BookOpen size={14} /> {item.tests} Tests</span>
                  {item.free && <span className="trending-free">Free</span>}
                  <span>{item.attempts ? `${item.attempts.toLocaleString()} attempts` : "Popular series"}</span>
                </div>
                <div className="trending-rating">
                  <strong><span aria-hidden="true">★</span> {item.rating?.toFixed(1) ?? "4.5"}</strong>
                  <span>{item.language}</span>
                </div>
                <Link className="trending-action" href={`/test-series/${item.slug}`}>
                  View Test Series <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mentor-section">
        <div className="container">
          <div className="mentor-heading">
            <div>
              <span className="section-kicker">{locale === "hi" ? "व्यक्तिगत मार्गदर्शन" : "1-TO-1 MENTORSHIP"}</span>
              <h2>{locale === "hi" ? "विषय विशेषज्ञ से सीखें" : "Learn from Subject Experts"}</h2>
              <p>{locale === "hi" ? "अपनी जरूरत के विषय चुनें और अनुभवी मेंटर से व्यक्तिगत मदद लें।" : "Choose a subject and get personalized guidance from an experienced mentor."}</p>
            </div>
            <Link className="text-link" href="/contact">{locale === "hi" ? "सभी मेंटर देखें" : "View all mentors"} <ArrowRight size={16} /></Link>
          </div>

          <div className="mentor-category-row" role="tablist" aria-label="Mentor subject categories">
            {mentorCategories.map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={mentorCategory === category}
                className={`mentor-category-tab${mentorCategory === category ? " active" : ""}`}
                key={category}
                onClick={() => setMentorCategory(category)}
              >
                {locale === "hi"
                  ? ({
                      "All Subjects": "सभी विषय",
                      "Quantitative Aptitude": "परिमाणात्मक",
                      Reasoning: "रीजनिंग",
                      English: "अंग्रेज़ी",
                      "General Knowledge": "सामान्य ज्ञान",
                      Science: "विज्ञान",
                    } as Record<string, string>)[category]
                  : category}
              </button>
            ))}
          </div>

          <div className="mentor-grid">
            {visibleMentors.map((mentor) => (
              <article className="mentor-card" key={mentor.name}>
                <div className="mentor-card-top">
                  <div className={`mentor-avatar mentor-avatar-${mentor.tone}`} aria-hidden="true">{mentor.initials}</div>
                  <span className="mentor-verified"><BadgeCheck size={15} /> Verified</span>
                </div>
                <h3>{mentor.name}</h3>
                <p className="mentor-subject"><GraduationCap size={15} /> {mentor.subject}</p>
                <div className="mentor-meta">
                  <span><strong>{mentor.rating}</strong> ★ Rating</span>
                  <span>{mentor.experience} experience</span>
                  <span>{mentor.sessions} sessions</span>
                </div>
                <div className="mentor-availability"><span className="availability-dot" /> {mentor.availability}</div>
                <Link className="mentor-action" href="/contact">
                  <Video size={16} /> Book 1-to-1 Session <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section free-section">
        <div className="container">
          <div className="section-heading"><div><span className="section-kicker">{locale === "hi" ? "पहले आज़माएँ" : "A GOOD PLACE TO BEGIN"}</span><h2>{t("startFree")}</h2><p>{locale === "hi" ? "निःशुल्क अभ्यास टेस्ट से शुरुआत करें।" : "Try a free practice test and get to know the learning experience."}</p></div><Link className="button button-secondary" href="/free-tests">{t("browseAll")} <ArrowRight size={16} /></Link></div>
          <div className="series-grid">{series.filter((item) => item.free).map((item) => <article className="series-card" key={item.slug}><div className="series-topline"><span className="pill pill-free">{t("freeLabel")}</span><span className="series-exam">{item.exam}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="series-meta"><span><BookOpen size={16} /> {item.tests} {t("tests")}</span><span>{item.language}</span></div><Link href={`/test-series/${item.slug}`} className="card-link">{t("viewDetails")} <ArrowRight size={16} /></Link></article>)}</div>
        </div>
      </section>

      <section className="section approach-section">
        <div className="container approach-grid">
          <div className="approach-copy"><span className="section-kicker">{locale === "hi" ? "आपकी तैयारी, आपका तरीका" : "A ROUTINE THAT WORKS FOR YOU"}</span><h2>{t("howTitle")}</h2><p>{t("howCopy")}</p><Link className="button button-primary" href="/exams">{t("explore")} <ArrowRight size={17} /></Link></div>
          <div className="steps-list"><div className="step-item"><span className="step-number">01</span><div><h3>{t("how1")}</h3><p>{locale === "hi" ? "अपने लक्ष्य से जुड़े विकल्प खोजें।" : "Explore practice options for the exam you are working towards."}</p></div><ChevronRight size={19} /></div><div className="step-item"><span className="step-number">02</span><div><h3>{t("how2")}</h3><p>{locale === "hi" ? "अपनी गति से विषयवार अभ्यास करें।" : "Work through focused tests at a pace that suits your routine."}</p></div><ChevronRight size={19} /></div><div className="step-item"><span className="step-number">03</span><div><h3>{t("how3")}</h3><p>{locale === "hi" ? "उत्तर और विषयवार प्रदर्शन देखें।" : "Review answers and understand which topics to revisit."}</p></div><ChevronRight size={19} /></div></div>
        </div>
      </section>

      <section className="section trust-section">
        <div className="container">
          <div className="section-heading centered"><span className="section-kicker">{locale === "hi" ? "छात्रों के लिए बनाया गया" : "BUILT AROUND YOUR LEARNING"}</span><h2>{t("trustTitle")}</h2><p>{locale === "hi" ? "स्पष्ट जानकारी और उपयोगी अभ्यास—बिना अनावश्यक शोर के।" : "Clear information and useful practice, without unnecessary noise."}</p></div>
          <div className="benefit-grid"><article><span className="benefit-icon"><Target /></span><h3>{t("trust1")}</h3><p>{t("trustCopy1")}</p></article><article><span className="benefit-icon"><BookOpen /></span><h3>{t("trust2")}</h3><p>{t("trustCopy2")}</p></article><article><span className="benefit-icon"><BarChart3 /></span><h3>{t("trust3")}</h3><p>{t("trustCopy3")}</p></article></div>
        </div>
      </section>

      <section className="section pricing-section">
        <div className="container">
          <div className="pricing-inclusions">
            <div className="pricing-inclusions-heading">
              <span className="section-kicker">{locale === "hi" ? "हर प्लान में शामिल" : "INCLUDED WITH YOUR PLAN"}</span>
              <h2>{locale === "hi" ? "पूरी तैयारी के लिए सभी ज़रूरी सुविधाएं" : "Everything you need to prepare"}</h2>
            </div>
            <div className="pricing-inclusions-grid">
              {[
                { icon: Infinity, title: locale === "hi" ? "Unlimited Mock Tests" : "Unlimited Mock Tests", text: locale === "hi" ? "जितनी बार चाहें अभ्यास करें" : "Practice as many times as you want" },
                { icon: FileText, title: locale === "hi" ? "Previous Year Papers" : "Previous Year Papers", text: locale === "hi" ? "पेपर टेस्ट करें और PDF डाउनलोड करें" : "Test attempts and PDF downloads" },
                { icon: Users, title: locale === "hi" ? "1-to-1 Mentorship" : "1-to-1 Mentorship", text: locale === "hi" ? "व्यक्तिगत मार्गदर्शन" : "Personal guidance from mentors" },
                { icon: Library, title: locale === "hi" ? "Digital Textbooks" : "Digital Textbooks", text: locale === "hi" ? "कहीं भी पढ़ने के लिए डिजिटल किताबें" : "Study-ready digital textbooks" },
                { icon: Newspaper, title: locale === "hi" ? "Current Affairs" : "Current Affairs", text: locale === "hi" ? "नियमित और परीक्षा-उन्मुख अपडेट" : "Regular exam-focused updates" },
                { icon: CalendarDays, title: locale === "hi" ? "Study Planner" : "Study Planner", text: locale === "hi" ? "अपनी पढ़ाई को व्यवस्थित करें" : "Organize your preparation routine" },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <article className="pricing-inclusion" key={feature.title}>
                    <span className="pricing-inclusion-icon"><Icon size={21} strokeWidth={1.8} /></span>
                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="section-heading centered">
            <span className="section-kicker">{locale === "hi" ? "आपके लिए सरल प्लान" : "SIMPLE PRICING"}</span>
            <h2>{locale === "hi" ? "सही तैयारी प्लान चुनें" : "Choose Your Preparation Plan"}</h2>
            <p>{locale === "hi" ? "अपनी जरूरत के हिसाब से मुफ्त या सस्ती सुविधाएं पाएं।" : "Start free or unlock more practice with a plan that suits you."}</p>
          </div>
          <div className="pricing-grid">
            <article className="pricing-card">
              <span className="pricing-badge free-plan">FREE</span>
              <h3>Free</h3>
              <div className="pricing-price"><strong>₹0</strong><span>Always</span></div>
              <ul>
                <li><CheckCircle2 size={16} /> Free practice test</li>
                <li><CheckCircle2 size={16} /> Basic result review</li>
                <li><CheckCircle2 size={16} /> Study exam details</li>
              </ul>
              <Link className="pricing-button" href="/register">Get Started <ArrowRight size={16} /></Link>
            </article>
            <article className="pricing-card pricing-featured">
              <span className="pricing-badge popular-plan">POPULAR</span>
              <h3>3 Months</h3>
              <div className="pricing-price"><strong>₹49</strong><span>/ 3 months</span></div>
              <ul>
                <li><CheckCircle2 size={16} /> Full test access</li>
                <li><CheckCircle2 size={16} /> Performance insights</li>
                <li><CheckCircle2 size={16} /> English & Hindi practice</li>
              </ul>
              <Link className="pricing-button" href="/pricing">Choose 3 Months <ArrowRight size={16} /></Link>
            </article>
            <article className="pricing-card">
              <span className="pricing-badge value-plan">BEST VALUE</span>
              <h3>6 Months</h3>
              <div className="pricing-price"><strong>₹99</strong><span>/ 6 months</span></div>
              <ul>
                <li><CheckCircle2 size={16} /> Everything in 3 months</li>
                <li><CheckCircle2 size={16} /> Longer preparation access</li>
                <li><CheckCircle2 size={16} /> Best value for students</li>
              </ul>
              <Link className="pricing-button" href="/pricing">Choose 6 Months <ArrowRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section home-news-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">{locale === "hi" ? "ताज़ा जानकारी" : "FROM THE RANKBOOK DESK"}</span>
              <h2>{locale === "hi" ? "लेटेस्ट ब्लॉग्स और न्यूज़" : "Latest Blogs & News"}</h2>
            </div>
            <Link className="text-link" href="/current-affairs">{locale === "hi" ? "सभी देखें" : "View all"} <ArrowRight size={16} /></Link>
          </div>
          <div className="home-news-grid">
            {[
              { category: locale === "hi" ? "परीक्षा अपडेट" : "Exam Updates", date: locale === "hi" ? "24 नवंबर 2026" : "Nov 24, 2026", title: locale === "hi" ? "साप्ताहिक करेंट अफेयर्स रिव्यू" : "Weekly Current Affairs Review", href: "/current-affairs/weekly-review", tone: "blue" },
              { category: locale === "hi" ? "स्टडी गाइड" : "Study Guide", date: locale === "hi" ? "22 नवंबर 2026" : "Nov 22, 2026", title: locale === "hi" ? "मुख्य आर्थिक संकेतकों को समझें" : "Understanding Key Economic Indicators", href: "/current-affairs/economy-brief", tone: "gold" },
              { category: locale === "hi" ? "रिवीजन टिप्स" : "Revision Tips", date: locale === "hi" ? "20 नवंबर 2026" : "Nov 20, 2026", title: locale === "hi" ? "विज्ञान और तकनीक: रिवीजन चैप्टर" : "Science & Technology Revision", href: "/current-affairs/science-technology", tone: "green" },
            ].map((item) => (
              <Link className="home-news-card" href={item.href} key={item.title}>
                <span className={`home-news-icon home-news-icon-${item.tone}`}><BookOpen size={20} /></span>
                <span className="home-news-content">
                  <span className="home-news-meta"><span>{item.category}</span><span><Clock3 size={12} /> {item.date}</span></span>
                  <strong>{item.title}</strong>
                </span>
                <ArrowRight className="home-news-arrow" size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section community-section">
        <div className="container">
          <div className="section-heading centered">
            <span className="section-kicker">{locale === "hi" ? "सीखते रहें, जुड़े रहें" : "LEARN TOGETHER"}</span>
            <h2>{locale === "hi" ? "हमारे समुदाय से जुड़ें" : "Join Our Community"}</h2>
            <p>{locale === "hi" ? "नए अपडेट, फ्री नोट्स और परीक्षा की तैयारी के लिए जुड़े रहें।" : "Get exam updates, study resources, and preparation tips across our channels."}</p>
          </div>
          <div className="community-grid">
            <a className="community-card telegram" href="https://telegram.org/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Send size={24} /></span>
              <div><strong>Telegram</strong><small>Join study updates</small></div>
              <ArrowRight size={18} />
            </a>
            <a className="community-card youtube" href="https://youtube.com/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Youtube size={24} /></span>
              <div><strong>YouTube</strong><small>Watch free lessons</small></div>
              <ArrowRight size={18} />
            </a>
            <a className="community-card instagram" href="https://instagram.com/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Instagram size={24} /></span>
              <div><strong>Instagram</strong><small>Daily exam tips</small></div>
              <ArrowRight size={18} />
            </a>
            <a className="community-card facebook" href="https://facebook.com/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Facebook size={24} /></span>
              <div><strong>Facebook</strong><small>Connect with students</small></div>
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <section className="closing-cta"><div className="container closing-inner"><div><span className="section-kicker">{locale === "hi" ? "आज ही शुरुआत करें" : "A GOOD NEXT STEP"}</span><h2>{locale === "hi" ? "एक अभ्यास टेस्ट से शुरुआत करें।" : "Take one step towards a stronger routine."}</h2><p>{locale === "hi" ? "मुफ़्त टेस्ट देखें और अपनी तैयारी की दिशा तय करें।" : "Explore a free test and find a practice rhythm that works for you."}</p></div><Link className="button button-gold" href="/free-tests">{t("freeTests")} <ArrowRight size={17} /></Link><Sparkles className="closing-sparkle" size={76} /></div></section>
    </>
  );
}
