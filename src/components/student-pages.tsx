"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BarChart3, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, FileText, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/components/locale-provider";

type User = { id: string; name: string | null; phone: string };
const studentLinks = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/exams", label: "My exams", icon: BookOpen },
  { href: "/app/results", label: "Results & analytics", icon: BarChart3 },
  { href: "/app/materials", label: "Study materials", icon: FileText },
  { href: "/app/orders", label: "Orders", icon: FileText },
  { href: "/app/support", label: "Support", icon: CircleHelp },
  { href: "/app/profile", label: "Profile", icon: UserRound },
];

export function StudentShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "signed-out" | "error">("loading");
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    fetch("/api/v1/auth/me").then(async (response) => {
      if (response.status === 401) return { state: "signed-out" as const };
      if (!response.ok) throw new Error("Account service is unavailable.");
      const data = await response.json() as { user: User };
      return { state: "ready" as const, user: data.user };
    }).then((result) => {
      if (!active) return;
      if (result.state === "ready") { setUser(result.user); setState("ready"); }
      else setState(result.state);
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, []);

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  if (state === "loading") return <div className="container content-page"><div className="loading-panel">Loading your account…</div></div>;
  if (state === "signed-out") return <div className="container content-page"><div className="empty-state"><h1>Sign in to continue</h1><p>Your dashboard and test attempts are private to your account.</p><Link className="button button-primary" href="/login">Sign in</Link></div></div>;
  if (state === "error") return <div className="container content-page"><div className="empty-state"><h1>We couldn’t load your account</h1><p>Check that the account service and database are available, then try again.</p><button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button></div></div>;

  return <div className="student-shell">
    <aside className={`student-sidebar ${menuOpen ? "is-open" : ""}`}>
      <div className="student-sidebar-heading"><Link className="brand" href="/app"><span className="brand-mark"><BookOpen size={19} /></span><span>RANK<span>BOOK</span></span></Link><button className="sidebar-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={20} /></button></div>
      <p className="sidebar-label">LEARNING</p>
      <nav aria-label="Student navigation">{studentLinks.map(({ href, label, icon: Icon }) => <Link className={`sidebar-link ${pathname === href ? "active" : ""}`} href={href} key={href} onClick={() => setMenuOpen(false)}><Icon size={18} /><span>{label}</span></Link>)}</nav>
      <div className="sidebar-user"><span className="avatar">{(user?.name?.[0] ?? "S").toUpperCase()}</span><div><strong>{user?.name || "Student"}</strong><small>{user?.phone.replace(/^(\+\d{2})\d+(\d{3})$/, "$1 ••••• $2")}</small></div></div>
      <button className="sidebar-logout" onClick={logout}><LogOut size={17} /> Sign out</button>
    </aside>
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <div className="student-main"><header className="student-topbar"><button className="student-menu-toggle" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button><span className="topbar-context">Student workspace</span><Link href="/" className="topbar-home">Visit RANKBOOK</Link></header><main className="student-content">{children}</main></div>
  </div>;
}

export function StudentDashboard() {
  const [attempts, setAttempts] = useState<Array<{ id: string; title: string; status: string; score: number | null; createdAt: string }>>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/v1/attempts").then(async (response) => {
      if (!response.ok) throw new Error("Could not load attempts.");
      const data = await response.json() as { attempts: typeof attempts };
      setAttempts(data.attempts);
    }).catch(() => setAttempts([])).finally(() => setLoading(false));
  }, []);
  return <div className="student-page">
    <div className="student-page-heading"><div><span className="section-kicker">YOUR PREPARATION</span><h1>Welcome back</h1><p>Choose your next focused step.</p></div><Link className="button button-gold" href="/exams">Explore exams <ArrowRight size={16} /></Link></div>
    <section className="dashboard-hero-card"><div><span className="section-kicker">A PLACE TO BEGIN</span><h2>Start with a free practice test</h2><p>Try a sample UPSC Prelims test and review your answers after submitting.</p><Link className="button button-primary" href="/app/tests/upsc-prelims-free/instructions">View test instructions <ArrowRight size={16} /></Link></div><div className="dashboard-hero-icon"><BookOpen size={38} /></div></section>
    <div className="dashboard-section-heading"><div><h2>Recent test activity</h2><p>Your submitted attempts and active practice.</p></div><Link href="/app/results">View all results <ArrowRight size={15} /></Link></div>
    {loading ? <div className="loading-panel">Loading your activity…</div> : attempts.length ? <div className="activity-list">{attempts.map((attempt) => <div className="activity-row" key={attempt.id}><span className="activity-icon"><FileText size={19} /></span><div><strong>{attempt.title}</strong><small>{new Date(attempt.createdAt).toLocaleDateString()}</small></div><span className={`status-label status-${attempt.status}`}>{attempt.status.replace("_", " ")}</span>{attempt.status === "in_progress" ? <Link className="card-link" href={`/app/tests/${attempt.id}`}>Continue</Link> : <Link className="card-link" href={`/app/results/${attempt.id}`}>Review</Link>}</div>)}</div> : <div className="empty-panel"><p>No completed tests yet. Start with a free sample and review your result here.</p><Link className="card-link" href="/app/tests/upsc-prelims-free/instructions">Explore the free test <ArrowRight size={15} /></Link></div>}
    <div className="dashboard-feature-grid"><Link className="dashboard-feature-card" href="/app/materials"><span className="material-icon"><BookOpen /></span><h3>Study materials</h3><p>Find resources by exam and subject.</p><ArrowRight size={17} /></Link><Link className="dashboard-feature-card" href="/app/profile"><span className="material-icon"><UserRound /></span><h3>Personalize your space</h3><p>Manage your profile and exam interests.</p><ArrowRight size={17} /></Link></div>
  </div>;
}

export function TestInstructions({ slug }: { slug: string }) {
  const router = useRouter();
  const idempotencyKey = useRef(crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/v1/attempts", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey.current }, body: JSON.stringify({ testSlug: slug }) });
      const data = await response.json() as { attemptId?: string; error?: { message?: string } };
      if (!response.ok || !data.attemptId) throw new Error(data.error?.message ?? "Could not start the test.");
      router.push(`/app/tests/${data.attemptId}`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not start the test."); setBusy(false); }
  }
  return <div className="student-page narrow-page"><Link href="/app" className="back-link"><ArrowLeft size={16} /> Back to dashboard</Link><span className="section-kicker">TEST INSTRUCTIONS</span><h1>UPSC Prelims Starter Test</h1><p className="page-lead">Read the details before starting. The timer begins when the server creates your attempt.</p><div className="test-facts"><div><strong>3</strong><span>Questions</span></div><div><strong>15 min</strong><span>Duration</span></div><div><strong>+2 / −0.5</strong><span>Marking</span></div><div><strong>English</strong><span>Question language</span></div></div><section className="content-panel"><h2>Before you begin</h2><ul className="instruction-list"><li>Keep a stable internet connection. Answers are saved to the server when acknowledged.</li><li>The timer is based on server time and continues if you leave this page.</li><li>At time expiry, the test stops accepting new answers and submits saved responses when the active test page can reach the server.</li><li>Correct answers are not shown until after you submit.</li></ul></section>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary" disabled={busy} onClick={start}>{busy ? "Starting test…" : "Start test"} <ArrowRight size={17} /></button></div>;
}

type TestQuestion = { id: string; position: number; prompt: string; options: Array<{ key: string; text: string }>; answer: string | null; markedForReview: boolean };
type Attempt = { id: string; status: string; title: string; deadlineAt: string; remainingSeconds: number; questions: TestQuestion[] };

export function TestPlayer({ attemptId }: { attemptId: string }) {
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [saveState, setSaveState] = useState("Loading attempt…");
  const [error, setError] = useState("");
  const router = useRouter();
  const deadlinePerf = useRef<number | null>(null);

  useEffect(() => {
    fetch(`/api/v1/attempts/${attemptId}`).then(async (response) => {
      const data = await response.json() as { attempt?: Attempt; error?: { message?: string } };
      if (!response.ok || !data.attempt) throw new Error(data.error?.message ?? "Could not load attempt.");
      deadlinePerf.current = performance.now() + data.attempt.remainingSeconds * 1000;
      setAttempt(data.attempt);
      if (data.attempt.status !== "in_progress") {
        router.replace(`/app/results/${data.attempt.id}`);
        return;
      }
      setState("ready");
      setSaveState("Answers are saved when acknowledged.");
    }).catch((reason) => { setError(reason instanceof Error ? reason.message : "Could not load attempt."); setState("error"); });
  }, [attemptId, router]);

  useEffect(() => {
    if (!attempt || attempt.status !== "in_progress") return;
    const deadline = deadlinePerf.current ?? performance.now() + attempt.remainingSeconds * 1000;
    const update = () => setSeconds(Math.max(0, Math.ceil((deadline - performance.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [attempt]);

  const question = attempt?.questions[current];
  const answeredCount = useMemo(() => attempt?.questions.filter((item) => item.answer !== null).length ?? 0, [attempt]);

  useEffect(() => {
    if (seconds === 0 && attempt?.status === "in_progress" && new Date(attempt.deadlineAt).getTime() <= Date.now()) void submitTest(true);
    // Timeout is keyed to the attempt and zero state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, attempt?.status]);

  async function saveAnswer(option: string | null, markedForReview = question?.markedForReview ?? false) {
    if (!attempt || !question) return;
    setSaveState("Saving…");
    const response = await fetch(`/api/v1/attempts/${attempt.id}/answers/${question.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(option ? { option, markedForReview } : question.answer ? { option: question.answer, markedForReview } : { markedForReview }),
    });
    const data = await response.json() as { error?: { message?: string } };
    if (!response.ok) throw new Error(data.error?.message ?? "Answer was not saved.");
    setAttempt((previous) => previous ? { ...previous, questions: previous.questions.map((item, index) => index === current ? { ...item, answer: option ?? item.answer, markedForReview } : item) } : previous);
    setSaveState("Saved");
  }

  async function selectOption(option: string) {
    try { await saveAnswer(option); }
    catch (reason) { setSaveState("Not saved"); setError(reason instanceof Error ? reason.message : "Answer was not saved."); }
  }

  async function submitTest(timedOut = false) {
    if (!attempt) return;
    if (!timedOut && !window.confirm(`Submit this test? ${attempt.questions.length - answeredCount} question(s) are unanswered.`)) return;
    setSaveState("Submitting…");
    const response = await fetch(`/api/v1/attempts/${attempt.id}/submit`, { method: "POST" });
    const data = await response.json() as { error?: { message?: string } };
    if (!response.ok) { setError(data.error?.message ?? "Could not submit the test."); setSaveState("Not submitted"); return; }
    router.replace(`/app/results/${attempt.id}`);
  }

  if (state === "loading") return <div className="student-page"><div className="loading-panel">Loading test…</div></div>;
  if (state === "error" || !attempt || !question) return <div className="student-page"><div className="empty-state"><h1>Test unavailable</h1><p>{error || "No questions are available for this attempt."}</p><Link className="button button-primary" href="/app">Back to dashboard</Link></div></div>;
  const timeLabel = `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return <div className="test-player">
    <header className="test-player-header"><Link href="/app" className="brand"><span className="brand-mark"><BookOpen size={18} /></span><span>RANK<span>BOOK</span></span></Link><strong>{attempt.title}</strong><span className={`save-indicator ${saveState === "Not saved" ? "save-error" : ""}`}>{saveState === "Saved" && <Check size={15} />}{saveState}</span><div className={`test-timer ${seconds < 60 ? "timer-warning" : ""}`} aria-label={`Time remaining ${timeLabel}`}><Clock3 size={17} />{timeLabel}</div><button className="button button-primary button-small" onClick={() => void submitTest()}>Submit</button></header>
    <div className="test-player-body"><main className="question-panel"><div className="question-meta"><span>Question {current + 1} of {attempt.questions.length}</span><span>+2 marks · −0.5 for incorrect</span></div><h1>{question.prompt}</h1><div className="answer-options" role="radiogroup" aria-label={`Answers for question ${current + 1}`}>{question.options.map((option) => <button key={option.key} role="radio" aria-checked={question.answer === option.key} className={`answer-option ${question.answer === option.key ? "selected" : ""}`} onClick={() => void selectOption(option.key)}><span className="option-key">{option.key.toUpperCase()}</span><span>{option.text}</span>{question.answer === option.key && <Check size={18} />}</button>)}</div>{error && <p className="form-error" role="alert">{error}</p>}<div className="question-actions"><button className="button button-secondary" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}><ChevronLeft size={17} /> Previous</button><button className={`button ${question.markedForReview ? "button-gold" : "button-secondary"}`} onClick={() => void saveAnswer(null, !question.markedForReview)}>{question.markedForReview ? "Marked for review" : "Mark for review"}</button><button className="button button-primary" disabled={current === attempt.questions.length - 1} onClick={() => setCurrent((value) => value + 1)}>Next <ChevronRight size={17} /></button></div></main>
      <aside className="question-palette"><h2>Question list</h2><p>{answeredCount} of {attempt.questions.length} answered</p><div className="palette-grid">{attempt.questions.map((item, index) => <button key={item.id} aria-label={`Question ${index + 1}${item.answer ? ", answered" : ", unanswered"}${item.markedForReview ? ", marked for review" : ""}`} className={`${index === current ? "current" : ""} ${item.answer ? "answered" : ""} ${item.markedForReview ? "marked" : ""}`} onClick={() => setCurrent(index)}>{index + 1}</button>)}</div><div className="palette-legend"><span><i className="legend-answered" /> Answered</span><span><i /> Unanswered</span><span><i className="legend-marked" /> Review</span></div></aside></div>
    <div className="test-player-mobile-footer"><span>{saveState}</span><button className="button button-secondary" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>Previous</button><button className="button button-primary" onClick={() => current === attempt.questions.length - 1 ? void submitTest() : setCurrent((value) => value + 1)}>{current === attempt.questions.length - 1 ? "Submit" : "Next"}</button></div>
  </div>;
}

export function ResultPage({ attemptId }: { attemptId: string }) {
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [review, setReview] = useState<Array<{ id: string; position: number; prompt: string; explanation: string | null; correctOption: string; selectedOption: string | null; options: Array<{ key: string; text: string }> }>>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/v1/attempts/${attemptId}/result`).then(async (response) => {
      const data = await response.json() as { result?: Record<string, unknown>; review?: typeof review; error?: { message?: string } };
      if (!response.ok || !data.result) throw new Error(data.error?.message ?? "Result unavailable.");
      setResult(data.result);
      setReview(data.review ?? []);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load result."));
  }, [attemptId]);
  if (error) return <div className="student-page"><div className="empty-state"><h1>Result unavailable</h1><p>{error}</p><Link className="button button-primary" href="/app">Back to dashboard</Link></div></div>;
  if (!result) return <div className="student-page"><div className="loading-panel">Loading result…</div></div>;
  return <div className="student-page narrow-page"><Link className="back-link" href="/app"><ArrowLeft size={16} /> Dashboard</Link><span className="section-kicker">TEST RESULT</span><h1>{String(result.title ?? "Your result")}</h1><div className="result-score-card"><span>Your score</span><strong>{Number(result.score).toFixed(2)}</strong><small>Server-evaluated result · {Number(result.eligibleCount)} attempt(s) in current cohort</small></div><div className="result-metrics"><div><span>Correct</span><strong>{String(result.correctCount)}</strong></div><div><span>Incorrect</span><strong>{String(result.wrongCount)}</strong></div><div><span>Unanswered</span><strong>{String(result.unansweredCount)}</strong></div><div><span>Accuracy</span><strong>{Number(result.accuracy).toFixed(1)}%</strong></div><div><span>Time taken</span><strong>{Math.floor(Number(result.timeTakenSeconds) / 60)} min</strong></div><div><span>Provisional rank</span><strong>{Number(result.eligibleCount) > 0 ? `#${result.rank}` : "Pending"}</strong></div></div><section className="content-panel"><h2>Answer review</h2>{review.map((question) => <details className="answer-review" key={question.id}><summary><span>Question {question.position}: {question.prompt}</span><strong className={question.selectedOption === question.correctOption ? "review-correct" : "review-incorrect"}>{question.selectedOption === question.correctOption ? "Correct" : question.selectedOption ? "Incorrect" : "Unanswered"}</strong></summary><div className="answer-review-body"><ul>{question.options.map((option) => <li className={option.key === question.correctOption ? "review-answer-correct" : option.key === question.selectedOption ? "review-answer-selected" : ""} key={option.key}>{option.text}{option.key === question.correctOption ? " — Correct answer" : option.key === question.selectedOption ? " — Your answer" : ""}</li>)}</ul>{question.explanation && <p><strong>Explanation:</strong> {question.explanation}</p>}</div></details>)}</section><section className="content-panel"><h2>Keep building your routine</h2><p>Revisit the concepts you found difficult and continue with another practice session.</p><Link className="button button-primary" href="/app/tests/upsc-prelims-free/instructions">Try another practice test <ArrowRight size={16} /></Link></section></div>;
}

export function StudentPlaceholder({ title, description }: { title: string; description: string }) {
  return <div className="student-page"><div className="student-page-heading"><div><span className="section-kicker">YOUR WORKSPACE</span><h1>{title}</h1><p>{description}</p></div></div><div className="empty-panel"><p>This section will show your account-specific information once it is available.</p><Link className="card-link" href="/app">Return to dashboard <ArrowRight size={15} /></Link></div></div>;
}

export function StudentResultsList() {
  const [rows, setRows] = useState<Array<{ id: string; title: string; status: string; score: number | null; createdAt: string }>>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/v1/attempts").then(async (response) => {
      const data = await response.json() as { attempts?: typeof rows; error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not load attempts.");
      setRows(data.attempts ?? []);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load attempts."));
  }, []);
  return <div className="student-page"><div className="student-page-heading"><div><span className="section-kicker">LEARNING HISTORY</span><h1>Results & analytics</h1><p>Review submitted tests and continue an active attempt.</p></div></div>{error ? <div className="empty-panel">{error}</div> : rows.length ? <div className="activity-list">{rows.map((row) => <div className="activity-row" key={row.id}><span className="activity-icon"><BarChart3 size={19} /></span><div><strong>{row.title}</strong><small>{new Date(row.createdAt).toLocaleDateString()}</small></div><span className={`status-label status-${row.status}`}>{row.status.replace("_", " ")}{row.score !== null ? ` · ${Number(row.score).toFixed(2)}` : ""}</span><Link className="card-link" href={row.status === "in_progress" ? `/app/tests/${row.id}` : `/app/results/${row.id}`}>{row.status === "in_progress" ? "Continue" : "Review"}</Link></div>)}</div> : <div className="empty-panel"><p>No tests yet. Your results will appear here after you complete a practice test.</p><Link className="card-link" href="/app/tests/upsc-prelims-free/instructions">Start a free test <ArrowRight size={15} /></Link></div>}</div>;
}

export function StudentProfile() {
  const { locale, setLocale } = useLocale();
  const [profile, setProfile] = useState<{ name: string | null; phone: string; locale?: string } | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { fetch("/api/v1/auth/me").then((response) => response.json()).then((data: { user?: { name: string | null; phone: string; locale?: string } }) => { if (data.user) { setProfile(data.user); setName(data.user.name ?? ""); if (data.user.locale === "en" || data.user.locale === "hi") setLocale(data.user.locale); } }).catch(() => setMessage("Unable to load profile.")); }, [setLocale]);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const formData = new FormData(event.currentTarget);
    const nextLocale = String(formData.get("locale")) === "hi" ? "hi" : "en";
    const response = await fetch("/api/v1/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName: name, locale: nextLocale }) });
    const data = await response.json() as { error?: { message?: string } };
    setMessage(response.ok ? "Profile updated." : data.error?.message ?? "Unable to update profile.");
    if (response.ok) setLocale(nextLocale);
  }
  return <div className="student-page narrow-page"><div className="student-page-heading"><div><span className="section-kicker">ACCOUNT SETTINGS</span><h1>Your profile</h1><p>Manage your account details and preferences.</p></div></div><form className="content-panel admin-form" onSubmit={save}><label>Display name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required /></label><label>Verified phone number<input value={profile?.phone ?? "Loading…"} disabled /></label><label>Interface language<select name="locale" value={locale} onChange={(event) => setLocale(event.target.value === "hi" ? "hi" : "en")}><option value="en">English</option><option value="hi">Hindi</option></select></label><p className="form-hint">Study-content language is selected separately on each resource when translations are available.</p><button className="button button-primary">Save profile</button>{message && <p className="notice-message" role="status">{message}</p>}</form></div>;
}

export function StudentOrders() {
  const [rows, setRows] = useState<Array<{ id: string; orderNumber: string; totalPaise: number; currency: string; status: string; createdAt: string; product: string }>>([]);
  const [error, setError] = useState("");
  useEffect(() => { fetch("/api/v1/orders").then(async (response) => { const data = await response.json() as { orders?: typeof rows; error?: { message?: string } }; if (!response.ok) throw new Error(data.error?.message ?? "Could not load orders."); setRows(data.orders ?? []); }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load orders.")); }, []);
  return <div className="student-page"><div className="student-page-heading"><div><span className="section-kicker">PURCHASE HISTORY</span><h1>Your orders</h1><p>Only verified payments grant access to paid content.</p></div></div>{error ? <div className="empty-panel">{error}</div> : rows.length ? <div className="activity-list">{rows.map((row) => <div className="activity-row" key={row.id}><span className="activity-icon"><FileText size={19} /></span><div><strong>{row.product}</strong><small>{row.orderNumber} · {new Date(row.createdAt).toLocaleDateString()}</small></div><strong>₹{(row.totalPaise / 100).toFixed(2)}</strong><span className={`status-label status-${row.status}`}>{row.status.replace("_", " ")}</span></div>)}</div> : <div className="empty-panel"><p>No orders yet. Free tests are available without purchase.</p><Link className="card-link" href="/test-series">Browse test series <ArrowRight size={15} /></Link></div>}</div>;
}

export function StudentSupport() {
  const [message, setMessage] = useState("");
  const [tickets, setTickets] = useState<Array<{ id: string; subject: string; category: string; status: string; createdAt: string }>>([]);
  const [busy, setBusy] = useState(false);
  const refresh = () => { fetch("/api/v1/support/tickets").then((response) => response.json()).then((data: { tickets?: typeof tickets }) => setTickets(data.tickets ?? [])).catch(() => setTickets([])); };
  useEffect(refresh, []);
  async function createTicket(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/v1/support/tickets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject: form.get("subject"), category: form.get("category"), message: form.get("message") }) });
    const data = await response.json() as { error?: { message?: string } };
    setMessage(response.ok ? "Support request submitted." : data.error?.message ?? "Unable to submit support request.");
    if (response.ok) { formElement.reset(); refresh(); }
    setBusy(false);
  }
  return <div className="student-page"><div className="student-page-heading"><div><span className="section-kicker">WE’RE HERE TO HELP</span><h1>Support</h1><p>Send a request with the details needed to help resolve your issue.</p></div></div><div className="support-layout"><form className="content-panel admin-form" onSubmit={createTicket}><h2>New support request</h2><label>Subject<input name="subject" required minLength={4} maxLength={200} /></label><label>Category<select name="category"><option value="account">Account</option><option value="test">Test or result</option><option value="payment">Payment</option><option value="content">Study content</option><option value="other">Other</option></select></label><label>How can we help?<textarea name="message" rows={5} required minLength={10} maxLength={5000} /></label><button className="button button-primary" disabled={busy}>{busy ? "Submitting…" : "Submit request"}</button>{message && <p className="notice-message" role="status">{message}</p>}</form><section className="content-panel"><h2>Your requests</h2>{tickets.length ? tickets.map((ticket) => <div className="related-series" key={ticket.id}><div><strong>{ticket.subject}</strong><p>{ticket.category} · {ticket.status}</p></div></div>) : <p>No support requests yet.</p>}</section></div></div>;
}
