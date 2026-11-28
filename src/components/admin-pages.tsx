"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, BookOpen, CreditCard, FileQuestion, LayoutDashboard, LogOut, Menu, Users, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type AdminUser = { id: string; name: string | null; phone: string };
const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/questions", label: "Questions", icon: FileQuestion },
  { href: "/admin/tests", label: "Tests", icon: BookOpen },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "denied" | "error">("loading");
  const [menuOpen, setMenuOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    fetch("/api/v1/admin/overview").then(async (response) => {
      if (response.status === 401 || response.status === 403) return { status: "denied" as const };
      if (!response.ok) throw new Error("Admin service is unavailable.");
      const me = await fetch("/api/v1/auth/me");
      if (!me.ok) throw new Error("Could not load admin account.");
      const data = await me.json() as { user: AdminUser };
      return { status: "ready" as const, user: data.user };
    }).then((result) => {
      if (!active) return;
      if (result.status === "ready") { setUser(result.user); setStatus("ready"); }
      else setStatus(result.status);
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, []);

  async function logout() { await fetch("/api/v1/auth/logout", { method: "POST" }); router.replace("/login"); }
  if (status === "loading") return <div className="container content-page"><div className="loading-panel">Checking administrator access…</div></div>;
  if (status === "denied") return <div className="container content-page"><div className="empty-state"><h1>Administrator access required</h1><p>Sign in with an authorized RANKBOOK staff account.</p><Link className="button button-primary" href="/login">Sign in</Link></div></div>;
  if (status === "error") return <div className="container content-page"><div className="empty-state"><h1>Admin workspace unavailable</h1><p>Check that the API and database are configured, then retry.</p><button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button></div></div>;

  return <div className="admin-shell">
    <aside className={`admin-sidebar ${menuOpen ? "is-open" : ""}`}><div className="admin-brand"><Link className="brand" href="/admin"><span className="brand-mark"><BookOpen size={19} /></span><span>RANK<span>BOOK</span></span></Link><span className="admin-badge">ADMIN</span><button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close admin navigation"><X size={20} /></button></div><p className="sidebar-label">WORKSPACE</p><nav aria-label="Admin navigation">{navItems.map(({ href, label, icon: Icon }) => <Link className={`sidebar-link ${path === href ? "active" : ""}`} href={href} key={href} onClick={() => setMenuOpen(false)}><Icon size={18} /><span>{label}</span></Link>)}</nav><div className="sidebar-user"><span className="avatar">{(user?.name?.[0] ?? "A").toUpperCase()}</span><div><strong>{user?.name || "Administrator"}</strong><small>Staff workspace</small></div></div><button className="sidebar-logout" onClick={logout}><LogOut size={17} /> Sign out</button></aside>
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close admin navigation" onClick={() => setMenuOpen(false)} />}
    <div className="admin-main"><header className="admin-topbar"><button className="student-menu-toggle" aria-label="Open admin navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button><strong>RANKBOOK Admin</strong><span className="environment-badge">Development</span><Link href="/" className="topbar-home">View website</Link></header><main className="admin-content">{children}</main></div>
  </div>;
}

type DataRow = Record<string, string | number | null>;

function useAdminData<T>(path: string, key: string) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    fetch(path).then(async (response) => {
      const data = await response.json() as Record<string, unknown> & { error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not load records.");
      if (active) {
        setRows((data[key] as T[]) ?? []);
        setError("");
      }
    }).catch((reason) => {
      if (active) setError(reason instanceof Error ? reason.message : "Could not load records.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [path, key, revision]);
  const refresh = () => { setLoading(true); setRevision((value) => value + 1); };
  return { rows, loading, error, refresh };
}

export function AdminOverview() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [failed, setFailed] = useState("");
  useEffect(() => {
    fetch("/api/v1/admin/overview").then(async (response) => {
      const data = await response.json() as { counts?: Record<string, number>; error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not load overview.");
      setCounts(data.counts ?? {});
    }).catch((reason) => setFailed(reason instanceof Error ? reason.message : "Could not load overview."));
  }, []);
  const metrics = [
    { label: "Active students", value: counts?.students ?? 0, icon: Users },
    { label: "Published questions", value: counts?.publishedQuestions ?? 0, icon: FileQuestion },
    { label: "Published tests", value: counts?.publishedTests ?? 0, icon: BookOpen },
    { label: "Paid orders", value: counts?.paidOrders ?? 0, icon: CreditCard },
  ];
  return <div className="admin-page"><div className="student-page-heading"><div><span className="section-kicker">OPERATIONS</span><h1>Admin overview</h1><p>Content, learners, and commerce at a glance.</p></div></div>{failed && <p className="form-error" role="alert">{failed}</p>}<div className="admin-metric-grid">{metrics.map(({ label, value, icon: Icon }) => <article className="admin-metric" key={label}><span><Icon size={19} /></span><small>{label}</small><strong>{counts ? value.toLocaleString() : "—"}</strong></article>)}</div><div className="content-panel admin-work-queue"><span className="section-kicker">NEXT STEPS</span><h2>Manage the learning experience</h2><div className="admin-action-links"><Link href="/admin/questions"><FileQuestion size={19} /><span><strong>Review question bank</strong><small>Create questions and publish reviewed versions.</small></span><ArrowRight size={17} /></Link><Link href="/admin/tests"><BookOpen size={19} /><span><strong>Build a test</strong><small>Compose a draft from published questions.</small></span><ArrowRight size={17} /></Link><Link href="/admin/students"><Users size={19} /><span><strong>Find a student</strong><small>View privacy-minimized account records.</small></span><ArrowRight size={17} /></Link></div></div></div>;
}

export function AdminQuestions() {
  const { rows, loading, error, refresh } = useAdminData<DataRow>("/api/v1/admin/questions", "questions");
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string }>>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { fetch("/api/v1/admin/subjects").then((response) => response.json()).then((data: { subjects?: Array<{ id: string; name: string }> }) => setSubjects(data.subjects ?? [])).catch(() => setSubjects([])); }, []);
  async function createQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const options = String(form.get("options") ?? "").split("\n").map((value) => value.trim()).filter(Boolean);
    try {
      const response = await fetch("/api/v1/admin/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subjectId: form.get("subjectId"), prompt: form.get("prompt"), options, correctOption: Number(form.get("correctOption")) - 1, explanation: form.get("explanation"), marksCorrect: Number(form.get("marksCorrect")), marksWrong: Number(form.get("marksWrong")) }) });
      const data = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not create question.");
      setMessage("Question saved as draft. Review it before publishing.");
      (event.target as HTMLFormElement).reset(); setFormOpen(false); refresh();
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Could not create question."); }
    finally { setBusy(false); }
  }
  async function publish(id: string) {
    setMessage("");
    const response = await fetch(`/api/v1/admin/questions/${id}/publish`, { method: "POST" });
    const data = await response.json() as { error?: { message?: string } };
    setMessage(response.ok ? "Question published." : data.error?.message ?? "Could not publish question.");
    refresh();
  }
  return <div className="admin-page"><div className="student-page-heading"><div><span className="section-kicker">CONTENT</span><h1>Question management</h1><p>Create, review, and publish versioned questions.</p></div><button className="button button-primary" onClick={() => setFormOpen(!formOpen)}>{formOpen ? "Close editor" : "Create question"}</button></div>{message && <p className="notice-message" role="status">{message}</p>}{formOpen && <form className="content-panel admin-form" onSubmit={createQuestion}><h2>New question draft</h2><label>Subject<select name="subjectId" required defaultValue=""><option value="" disabled>Select subject</option>{subjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.name}</option>)}</select></label><label>Question prompt<textarea name="prompt" rows={3} required minLength={8} /></label><label>Answer options (one per line)<textarea name="options" rows={4} required placeholder={"Option one\nOption two\nOption three\nOption four"} /></label><div className="form-two-col"><label>Correct option number<input name="correctOption" type="number" min={1} max={6} defaultValue={1} required /><small>Numbering starts at 1.</small></label><label>Marks for correct<input name="marksCorrect" type="number" min={0.1} step="0.1" defaultValue={1} required /></label><label>Penalty for wrong<input name="marksWrong" type="number" min={0} step="0.1" defaultValue={0} required /></label></div><label>Explanation<textarea name="explanation" rows={2} /></label><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save as draft"}</button></form>}<DataTable rows={rows} loading={loading} error={error} columns={["prompt", "subject", "status", "version", "updatedAt"]} onAction={(row) => row.status === "draft" ? void publish(String(row.id)) : undefined} actionLabel="Publish" /></div>;
}

export function AdminTests() {
  const { rows, loading, error, refresh } = useAdminData<DataRow>("/api/v1/admin/tests", "tests");
  const [series, setSeries] = useState<Array<{ id: string; title: string; exam: string; isTrending: boolean }>>([]);
  const [exams, setExams] = useState<Array<{ id: string; name: string }>>([]);
  const [questions, setQuestions] = useState<Array<{ id: string; prompt: string; subject: string }>>([]);
  const [open, setOpen] = useState(false);
  const [seriesOpen, setSeriesOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    Promise.all([fetch("/api/v1/admin/series").then((response) => response.json()), fetch("/api/v1/admin/question-versions").then((response) => response.json())])
      .then(([seriesData, questionData]: [{ series?: typeof series; exams?: typeof exams }, { questions?: typeof questions }]) => { setSeries(seriesData.series ?? []); setExams(seriesData.exams ?? []); setQuestions(questionData.questions ?? []); })
      .catch(() => setMessage("Could not load test-builder options."));
  }, []);
  async function createSeries(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/v1/admin/series", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: form.get("examId"),
          title: form.get("title"),
          isTrending: form.get("isTrending") === "on",
        }),
      });
      const data = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not create test series.");
      setMessage("Test series published.");
      (event.target as HTMLFormElement).reset();
      setSeriesOpen(false);
      const seriesResponse = await fetch("/api/v1/admin/series").then((result) => result.json()) as { series?: typeof series };
      setSeries(seriesResponse.series ?? []);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not create test series.");
    } finally {
      setBusy(false);
    }
  }
  async function toggleTrending(seriesId: string, isTrending: boolean) {
    setMessage("");
    const response = await fetch(`/api/v1/admin/series/${seriesId}/trending`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isTrending }),
    });
    const data = await response.json() as { error?: { message?: string } };
    if (!response.ok) {
      setMessage(data.error?.message ?? "Could not update trending status.");
      return;
    }
    setSeries((current) => current.map((item) => item.id === seriesId ? { ...item, isTrending } : item));
    setMessage(isTrending ? "Series marked as trending." : "Series removed from trending.");
  }
  async function createTest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const questionIds = form.getAll("questionVersionIds").map(String);
    try {
      const response = await fetch("/api/v1/admin/tests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seriesId: form.get("seriesId"), title: form.get("title"), durationSeconds: Number(form.get("durationMinutes")) * 60, questionVersionIds: questionIds, marksCorrect: Number(form.get("marksCorrect")), marksWrong: Number(form.get("marksWrong")) }) });
      const data = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not create test.");
      setMessage("Test saved as draft. Review it before publishing.");
      (event.target as HTMLFormElement).reset(); setOpen(false); refresh();
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Could not create test."); }
    finally { setBusy(false); }
  }
  async function publish(id: string) {
    const response = await fetch(`/api/v1/admin/tests/${id}/publish`, { method: "POST" });
    const data = await response.json() as { error?: { message?: string } };
    setMessage(response.ok ? "Test published." : data.error?.message ?? "Could not publish test.");
    refresh();
  }
  return <div className="admin-page">
    <div className="student-page-heading">
      <div><span className="section-kicker">CONTENT</span><h1>Test management</h1><p>Create test series, manage trending, and compose published tests.</p></div>
      <div className="admin-heading-actions"><button className="button button-secondary" onClick={() => setSeriesOpen(!seriesOpen)}>{seriesOpen ? "Close series" : "Create series"}</button><button className="button button-primary" onClick={() => setOpen(!open)}>{open ? "Close builder" : "Create test"}</button></div>
    </div>
    {message && <p className="notice-message" role="status">{message}</p>}
    {seriesOpen && <form className="content-panel admin-form" onSubmit={createSeries}>
      <h2>New published test series</h2>
      <label>Exam<select name="examId" required defaultValue=""><option value="" disabled>Select exam</option>{exams.map((exam) => <option value={exam.id} key={exam.id}>{exam.name}</option>)}</select></label>
      <label>Series title<input name="title" required minLength={3} maxLength={200} /></label>
      <label className="checkbox-inline"><input type="checkbox" name="isTrending" /> Show this series in Trending Test Series</label>
      <button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Publish series"}</button>
    </form>}
    {series.length > 0 && <section className="content-panel trending-admin-list"><h2>Test series and trending</h2>{series.map((item) => <div className="trending-admin-row" key={item.id}><div><strong>{item.title}</strong><small>{item.exam}</small></div><button className={`button button-small ${item.isTrending ? "button-primary" : "button-secondary"}`} onClick={() => void toggleTrending(item.id, !item.isTrending)}>{item.isTrending ? "Trending: On" : "Mark Trending"}</button></div>)}</section>}
    {open && <form className="content-panel admin-form" onSubmit={createTest}>
      <h2>New test draft</h2>
      <label>Test series<select name="seriesId" required defaultValue=""><option value="" disabled>Select series</option>{series.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
      <label>Test title<input name="title" required minLength={3} maxLength={200} /></label>
      <div className="form-two-col"><label>Duration (minutes)<input name="durationMinutes" type="number" min={1} max={480} defaultValue={15} required /></label><label>Marks for correct<input name="marksCorrect" type="number" min={0.1} step="0.1" defaultValue={2} required /></label><label>Penalty for wrong<input name="marksWrong" type="number" min={0} step="0.1" defaultValue={0.5} required /></label></div>
      <fieldset className="question-picker"><legend>Choose published questions</legend>{questions.length ? questions.map((question) => <label key={question.id}><input type="checkbox" name="questionVersionIds" value={question.id} /><span><strong>{question.subject}</strong><small>{question.prompt}</small></span></label>) : <p>No published questions are available.</p>}</fieldset>
      <button className="button button-primary" disabled={busy || questions.length === 0}>{busy ? "Saving…" : "Save test as draft"}</button>
    </form>}
    <DataTable rows={rows} loading={loading} error={error} columns={["title", "series", "status", "accessType", "questionCount"]} onAction={(row) => row.status !== "published" ? void publish(String(row.id)) : undefined} actionLabel="Publish" />
  </div>;
}

export function AdminStudents() { const { rows, loading, error } = useAdminData<DataRow>("/api/v1/admin/students", "students"); return <ResourcePage title="Student management" description="Privacy-minimized account records." rows={rows} loading={loading} error={error} columns={["name", "phone", "status", "createdAt"]} />; }
export function AdminPayments() { const { rows, loading, error } = useAdminData<DataRow>("/api/v1/admin/orders", "orders"); return <ResourcePage title="Payment management" description="Order records from verified payment state. A browser redirect never marks an order paid." rows={rows} loading={loading} error={error} columns={["orderNumber", "customer", "totalPaise", "currency", "status", "createdAt"]} />; }

function ResourcePage({ title, description, rows, loading, error, columns }: { title: string; description: string; rows: DataRow[]; loading: boolean; error: string; columns: string[] }) {
  return <div className="admin-page"><div className="student-page-heading"><div><span className="section-kicker">OPERATIONS</span><h1>{title}</h1><p>{description}</p></div></div><DataTable rows={rows} loading={loading} error={error} columns={columns} /></div>;
}

function DataTable({ rows, loading, error, columns, onAction, actionLabel }: { rows: DataRow[]; loading: boolean; error: string; columns: string[]; onAction?: (row: DataRow) => void; actionLabel?: string }) {
  const labels = useMemo(() => Object.fromEntries(columns.map((key) => [key, key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())])), [columns]);
  if (loading) return <div className="loading-panel">Loading records…</div>;
  if (error) return <div className="empty-panel"><p>{error}</p></div>;
  if (!rows.length) return <div className="empty-panel"><p>No records found.</p></div>;
  return <div className="table-wrap"><table className="admin-table"><thead><tr>{columns.map((column) => <th key={column}>{labels[column]}</th>)}{onAction && <th>Action</th>}</tr></thead><tbody>{rows.map((row) => <tr key={String(row.id)}>{columns.map((column) => <td key={column}>{column === "prompt" ? String(row[column] ?? "").slice(0, 100) : column === "totalPaise" ? `₹${(Number(row[column]) / 100).toFixed(2)}` : String(row[column] ?? "—")}</td>)}{onAction && <td><button className="table-action" onClick={() => onAction(row)}>{actionLabel}</button></td>}</tr>)}</tbody></table></div>;
}
