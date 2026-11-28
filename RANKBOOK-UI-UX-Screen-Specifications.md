# RANKBOOK UI/UX — Screen Specifications

This specification applies the approved foundation in [RANKBOOK-UI-UX-Design-System.md](./RANKBOOK-UI-UX-Design-System.md) to the remaining requested screens. It is a design/implementation handoff, not production UI code. The approved visual language remains navy-led, gold-accented, mobile-first, bilingual, accessible, and restrained.

## 1. Shared application shells

### Public shell

- Header: RANKBOOK wordmark, Exams, Test Series, Study Resources, Pricing, language selector, and Sign in/account.
- Footer: exam discovery, resources, help/contact, About, policy links, and language control.
- Public content pages use breadcrumbs after the top-level page. Keep search and filters near the results they control.

### Student shell

- Desktop: left navigation rail (Home, My Exams, Tests, Results & Analytics, Materials, Current Affairs, Orders, Support) and top bar with page title, language, notifications, and profile.
- Tablet: collapsible rail; content remains primary.
- Mobile: compact top bar and a bottom navigation for the most-used destinations (Home, Tests, Results, Materials, Profile); secondary destinations remain in an accessible menu.
- Show active exam context where relevant. Do not display paid-only sections as available when access is not granted; explain the locked state and provide a clear, non-coercive route to details.

### Admin shell

- Desktop: persistent left navigation grouped by Content, Students, Commerce, and Operations; top bar with environment label, global search, notifications, and staff profile.
- Tablet/mobile: navigation becomes a drawer. Tables adapt to labeled record cards or carefully chosen priority columns.
- Display a clear “Admin” context and production/staging environment marker. Use confirmation and audit context for sensitive operations.
- Hide controls the current staff role cannot use, but continue to enforce every permission on the API.

### Shared screen states

Every data-driven screen must specify: initial loading/skeleton, empty state with a useful next action, recoverable error with retry, permission-denied state, and success confirmation. Search/filter screens preserve user selections when possible. Use confirmation dialogs only for destructive or consequential actions.

## 2. Public and discovery screens

### 2.1 Exam Categories

**Purpose:** Help aspirants browse the supported exam landscape without forcing them to understand internal platform taxonomy.

**Desktop composition**

1. Public shell and breadcrumb: Home → Exams.
2. H1 “Explore exams”; short explanation and search field.
3. Category filter chips or a compact left filter: Civil Services, SSC, Railways, Banking, Defence, Teaching, State/Police.
4. Category groups with section heading, one-line explanation, and exam cards in a 3-column grid.
5. Each exam card: exam name, concise scope/level, available test-series count only if current, and “View exam”.
6. Footer CTA to explore free tests.

**Mobile:** Search spans the content width; category selector is a horizontal chip row with a visible overflow affordance or a filter sheet. Cards stack. Preserve the selected category in the URL/query state for shareable navigation.

**Interaction/states:** Search by exam acronym and full name; show a useful no-results state. Do not use logos/seals that suggest official affiliation. If no test series are live for an exam, say so plainly instead of showing a dead-end count.

### 2.2 Exam Details

**Purpose:** Orient the learner to one examination and present relevant preparation options.

**Layout**

- Breadcrumbs and an exam hero: exam name, category, neutral descriptive copy, optional official-exam information only when editorially sourced, and a primary “Explore test series” action.
- Secondary navigation/tabs: Overview, Test Series, Subjects, Free Tests, Study Material (render only sections with published content).
- “Prepare with RANKBOOK” summary with available series, free tests, and resources.
- Subject/section list as scannable rows/cards, not an exhaustive wall of chapters.
- Relevant popular series and free test cards.
- FAQ section with published, exam-specific answers.

**Mobile:** Hero stacks; primary CTA remains near the title; tabs become scrollable or a select menu with accessible selected state. Avoid sticky bars that consume too much viewport.

**States:** Show an informative “content coming soon” message with alternative exams/resources if the catalog is empty. Include published/updated dates for time-sensitive information where relevant.

### 2.3 Test Series Listing

**Purpose:** Let students find and compare relevant free/paid series.

**Layout**

- H1 and exam context; search within series.
- Filter controls: exam, access type (Free/Paid), subjects, availability. Desktop filters sit in a narrow rail; mobile opens a filter sheet with Apply and Reset.
- Sort options with explicit labels (Recommended, Newest, Price) and no hidden default ranking.
- Result count and active filter chips with remove controls.
- Series cards: title, exam, included test count, language(s), validity, price/free label, concise benefit statement, and details action.
- Paid cards disclose applicable validity/terms before checkout. No false discounted-price presentation.

**Responsive:** Three columns on wide desktop, two at tablet, one on mobile. If a comparison feature is later approved, limit it to a few comparable attributes and keep it usable on mobile.

### 2.4 Test Series Details

**Purpose:** Help a student decide whether a specific series fits before purchase or enrollment.

**Layout**

- Breadcrumbs and title with exam/level labels.
- Summary panel: what is included, number of tests, language, validity/access period, intended audience, and price.
- Desktop: purchase/enroll card in a right column; mobile: purchase action follows the summary and terms (not an obstructive sticky overlay).
- Included tests grouped by mock, sectional, practice, or other configured type; show availability, duration, question count, and free/locked state.
- Sample/preview content where allowed; learning outcomes and included resources.
- Clear payment/refund terms link before the purchase CTA.
- FAQ and related series below.

**Actions:** “Start free test”, “Enroll” or “Buy series” depending on access; “Continue” if already entitled. Avoid ambiguous generic “Get started”.

**States:** Already purchased, expired, not yet available, sold/unavailable, signed out, and payment pending all get distinct explanations and next steps.

## 3. Test-taking and learning screens

### 3.1 Mock Test Instructions

**Purpose:** Prevent accidental starts and ensure students understand test rules.

**Layout**

- Focused, low-distraction page with RANKBOOK mark, test title, exam/series, and a clear instruction heading.
- Summary strip: question count, duration, marks, negative marking, sections, language, and availability. Hide values not applicable; never invent defaults.
- Numbered rules in plain language: timer behavior, autosave/sync indicators, navigation, unanswered questions, submission, and result availability.
- Tech readiness reminder: stable connection and supported browser. Do not imply offline completion.
- Agreement checkbox only if legally/product-necessary; do not make it an unnecessary dark pattern.
- Primary “Start test” CTA plus “Back to test details”.

**Mobile:** Stack summary values into a compact two-column definition list; keep CTA reachable below all essential rules. Include a final confirmation if starting consumes a limited attempt.

### 3.2 Online Exam Interface

**Purpose:** A calm, reliable, exam-focused workspace. Correctness and recovery take precedence over decorative styling.

**Desktop layout**

```text
┌─────────────────────────────────────────────────────────────────────┐
│ RANKBOOK · Test title       Saved ✓ / Syncing…         42:18  Submit│
├─────────────────────────────────────────────────────────────────────┤
│ Section tabs / section status                                       │
├────────────────────────────────────────────────┬────────────────────┤
│ Q 12 of 50      Marks +2 / −0.5                │ Question palette   │
│ Question prompt and accessible media            │ Answered /         │
│                                                  │ Unanswered /       │
│ ○ Option A                                       │ Review / Current   │
│ ○ Option B                                       │                    │
│ ○ Option C                                       │ [1] [2] [3] ...   │
│ ○ Option D                                       │                    │
│                                                  │ Section summary   │
│ [Previous] [Mark for review] [Save & Next]       │                    │
└────────────────────────────────────────────────┴────────────────────┘
```

- Timer is visible and readable; use text/icon state near deadline, not color alone. The server is authoritative.
- Header shows “Saved”, “Saving…”, or “Connection lost—answers may not be saved”; do not show success until the API acknowledges persistence.
- Question area supports keyboard/screen-reader option selection and readable Hindi/English content. Images/diagrams have appropriate descriptions or an equivalent accessible explanation.
- Palette uses text/legend for answered, unanswered, marked, and current. Do not rely only on green/red color.
- On submit, show a review modal with counts of answered/unanswered/marked and an explicit final confirmation. If the time expires, explain automatic submission.
- Avoid leaving the page or changing language in a way that risks losing unsaved answers; warn only when unsaved changes exist.

**Mobile behavior**

- Use a single question column with question number, timer, and saved-state indicator in a compact top region.
- Put the palette behind a clearly labeled “Question list” drawer/sheet; expose status legend.
- Answer options are full-width, large touch targets; no tiny radio controls.
- Place Previous / Mark / Next actions in a stable bottom action area that does not cover content or browser controls.
- Keep Submit distinct from Next; use a confirmation step. Ensure small screens and browser zoom can reach every question/control.
- Test thoroughly for rotation, interruptions, app/browser backgrounding, network loss, and reconnect. Make sync state explicit.

### 3.3 Test Result Page

**Purpose:** Explain performance and provide a useful next learning action.

**Layout**

- Private result header: test name, attempt date, status, and whether ranking is provisional/final.
- Score summary as a prominent number with maximum score and scoring context; companion cards for correct, wrong, unanswered, accuracy, and time.
- Rank/percentile shown only when eligible data exists; label cohort, attempt basis, and provisional status.
- Topic/subject performance chart with accessible text/table equivalent.
- Answer review list with chosen answer, correct answer, marks, explanation, and question status according to configured result visibility.
- Actions: review answers, retry (if permitted), return to dashboard, and view series.

**Mobile:** Stack score and metrics; charts become compact and include textual summaries; answer review is a question-by-question accordion that preserves clear numbering.

**States:** Evaluation pending, result withheld, no eligible rank cohort, test cancelled/invalidated, and corrected result each have explicit status copy. Display a revision notice if an admin correction changes the result.

### 3.4 Student Dashboard

**Purpose:** Give a returning student a clear next action and a useful snapshot without overwhelming them.

**Layout**

1. Greeting with name where available and selected exam context.
2. Primary “Continue test” card only if an active attempt exists; otherwise “Find your next test”.
3. Exam selector/My Exams summary.
4. Upcoming/recommended tests based on transparent rules (e.g. selected exam and available access); avoid unexplained personalization.
5. Recent results with score/date and “Review”.
6. Learning snapshot: recently practiced topics and trend over a stated period.
7. Recently added materials/current affairs, if relevant to selected exams.
8. Small support/help entry point.

**Responsive:** Desktop may use two columns for activity and recommendations; mobile is a single prioritized feed. Limit dashboard widgets to what has usable data; do not render empty charts.

**States:** New student onboarding prompt, no selected exam, no attempts, expired access, and returning user with active attempt. A no-data dashboard should guide setup rather than imply failure.

### 3.5 Student Profile

**Purpose:** Manage account and preferences safely.

**Sections**

- Personal details: display name and verified phone/email state.
- Exam interests: add/remove exam preferences; explain these personalize discovery and do not limit catalog access.
- Language preferences: interface language separate from study-content language.
- Notifications: channel/category opt-ins and important transactional notices.
- Security: active sessions/devices, sign out of all sessions, account recovery.
- Purchases and support links.
- Account deletion/request access to personal data, with clear consequences and confirmation.

**Responsive:** Desktop uses a section menu and form panel; mobile uses a vertical list with one section per page or clearly separated panels.

**States:** Verification pending/failed; save success; session revocation confirmation; deletion request submitted. Never expose full sensitive phone/email unnecessarily.

### 3.6 Study Material Library

**Purpose:** Find and securely access relevant learning material.

**Layout**

- Search by title/topic; filters for exam, subject, chapter, language, format, and free/included access.
- Material list/card: title, subject/chapter, language, format, updated date, and access label.
- Detail view or expanded row: summary, file size/type, entitlement state, and “Open/Download” action.
- Locked content explains which series/access grants it, with a details link.

**Responsive:** Desktop filter rail and list/grid toggle; mobile filter sheet and stacked material cards. Keep download controls explicit and usable without hover.

**Secure access behavior:** Request a short-lived access URL only after authorization; handle expired links with a “Get a new link” action. Do not expose storage keys or permanent public URLs.

### 3.7 PYQ Library

**Purpose:** Discover previous-year question papers and related practice without implying unverified official provenance.

**Layout**

- H1 “Previous year questions” and selected exam/context.
- Filters: exam, year, paper/shift, subject, language, and available format.
- Result rows/cards show year, paper/shift, language, source/verification label, and available actions (practice, view, download).
- Optional practice mode can open questions in a distinct PYQ attempt/review flow.
- Show provenance and disclaimer where material is user-submitted, reconstructed, or not officially published.

**Mobile:** Filters in sheet; each result is a labeled card with year and paper prominent. Separate “Practice” from “Download”.

**States:** No verified papers for filters, unavailable file, and language not available; never silently substitute another year/language.

### 3.8 Current Affairs

**Purpose:** Provide a browsable, editorially maintained current-affairs feed.

**Layout**

- Date/category controls (national, economy, science, international, state, etc., only if editorial taxonomy exists).
- Search and language selector.
- Feed cards with title, published date, category, short summary, and reading time where computed.
- Article detail uses readable width, clear source links, publication/update date, and previous/next navigation.
- Optional bookmarks or quizzes can be added later; avoid implying these are MVP unless built.

**Responsive:** Feed becomes one column; filters collapse; article typography preserves line length and supports text zoom. Sticky controls must not obscure content.

**Editorial trust:** distinguish reporting date and publication date; cite sources where content is based on external facts. Show corrections/updates clearly.

### 3.9 Pricing Page

**Purpose:** Make product value, included access, and terms easy to compare.

**Layout**

- H1 “Choose your preparation plan” with concise explanation; provide exam filter if catalog spans many exams.
- Product cards with name, exam coverage, included tests/resources, validity, price, taxes/fees disclosure as applicable, and a single CTA.
- Highlight one option only if there is a defensible, transparent recommendation; no fake “most popular” labels.
- Comparison table for meaningful differences, with an accessible stacked mobile equivalent.
- FAQ covering payment methods, access start/end, renewal (if any), refund/cancellation, and support.
- Links to terms and refund policy before checkout.

**Responsive:** Cards stack; comparison becomes labeled feature rows or a selected-plan comparison, not a wide clipped table.

**States:** Sale/price expiry only when real and server-controlled; unavailable product; signed-in entitlement already active; price changed between page and checkout should be clearly reconfirmed before payment.

## 4. Authentication screens

### 4.1 Login Page

**Purpose:** Fast, secure return to the student's account.

**Layout**

- Calm two-part desktop view: compact brand/value panel and a focused sign-in form. On mobile, show wordmark and form only.
- H1 “Sign in to RANKBOOK”; phone number with country code; continue button; concise OTP explanation.
- OTP view: masked destination, resend timer, paste-friendly code entry, edit number action.
- Link to account creation/help. Do not include an unnecessary password field if OTP is the selected MVP method.

**States:** Invalid phone, OTP sent, wrong/expired OTP, rate limit, delivery failure, account disabled, and network error. Use generic account-existence wording to reduce enumeration. Preserve phone input on recoverable errors.

### 4.2 Registration Page

**Purpose:** Create an account with minimal friction and clear consent.

**Layout**

- Phone number and OTP verification, display name, preferred interface language, and optional exam interest.
- Explain the minimum required information and why it is requested.
- Terms/privacy agreement is explicit and not preselected where consent is required; marketing notifications are a separate optional choice.
- Show concise steps/progress if registration spans verification and profile setup.

**States:** Phone already registered routes to sign-in without exposing account details; OTP expiry/resend; profile validation; consent not completed; success routes to onboarding/dashboard.

**Mobile:** Single-column form, persistent labels, full-width actions, accessible numeric keyboard, OTP paste support, and no small multi-column fields.

## 5. Admin screens

All admin screens use the admin shell, role-appropriate controls, clear record ownership/context, and audit-aware confirmation for sensitive changes. Status labels always include text. Dangerous actions are not placed beside routine actions without spacing or confirmation.

### 5.1 Admin Dashboard

**Purpose:** Show operational work and exceptions, not vanity metrics.

**Layout**

- Environment badge and date range.
- KPI row: active students, completed tests, paid orders, gross/net sales only if definitions are documented.
- Work queues: drafts awaiting review, scheduled publications, failed/late payment events, support tickets awaiting response.
- Recent audit-sensitive events and system health summary.
- Charts only for actionable trends; each has period, unit, and data table alternative.

**Role behavior:** Editors see content queue first; support sees ticket/payment lookup summaries; owners see commerce and access controls. Never display sensitive student data on a shared dashboard by default.

### 5.2 Question Management

**Purpose:** Create, review, translate, and maintain versioned questions with quality control.

**List view**

- Search by prompt/ID; filters for exam, subject, chapter, type, difficulty, language completeness, status, author, and updated date.
- Columns: question ID/title snippet, taxonomy, type, language status, lifecycle state, updated time, owner; row actions based on permissions.
- Bulk actions limited to safe operations such as tagging or archive request; never bulk-publish without review safeguards.

**Editor view**

- Step/grouped layout: taxonomy and metadata; prompt/media; answer options; correct answer/marking; explanation and translations; preview; review/publish.
- Preview student rendering in both desktop/mobile and selected language.
- Version history and review comments visible; published version is immutable—editing creates a new draft version.
- Validation errors are specific: missing correct answer, incomplete translation, unsupported media, duplicate options, invalid marks.
- Clearly mark answer-key fields as restricted; avoid exposing correct answers in student preview network payloads.

**Responsive:** Admin editing is optimized for desktop/tablet; on mobile allow review and simple edits but do not compress complex answer authoring into a narrow multi-column form.

### 5.3 Test Management

**Purpose:** Compose, validate, schedule, and publish versioned tests and series.

**List view:** Search/filter by exam, series, status, access, availability, owner, and publication date. Show test title, version, question count, duration, status, and last update.

**Builder workflow**

1. Basics: exam/series, title, access, availability.
2. Rules: duration, question count, marks, negative marking, sections, attempt policy, result visibility.
3. Question selection: searchable bank with language/type/status validation and ordering.
4. Preview: student view, language preview, total marks/duration and section check.
5. Publish: validation summary, reviewer approval, publication timing, and immutable version confirmation.

**Safeguards:** Warn if selected questions lack the chosen language, are unpublished, or lack answer keys. Changing a published test creates a new version and never mutates past attempt results. Show dependencies before archive/unpublish.

### 5.4 Student Management

**Purpose:** Find accounts and resolve support/access issues with least-privilege visibility.

**List:** Search by account ID, verified phone suffix, or name; filters by status, signup date, selected exam, and entitlement. Mask phone/email by default. Display account ID, name, masked contact, status, signup date, and access summary.

**Detail:** Profile/preferences; orders and entitlements; attempts/results summary; active sessions; support history; admin notes if approved by policy.

**Actions:** Suspend/restore, revoke sessions, grant/revoke a documented entitlement, or initiate a support workflow. High-impact actions require permission, reason, confirmation, and audit log. Avoid editing result scores from this screen.

**Privacy:** Show only fields needed by role. Every sensitive record lookup/action is auditable; do not display OTPs, refresh tokens, card data, or full provider secrets.

### 5.5 Payment Management

**Purpose:** Reconcile commerce records and diagnose issues without treating the browser redirect as proof of payment.

**List:** Filters by date, order/payment status, provider, amount range, and reconciliation state. Columns: order number, masked student, amount/currency, provider reference, local state, provider state, created/verified time.

**Detail:** Order line/product, amount breakdown, payment attempts, sanitized webhook timeline, entitlement state, reconciliation result, and support context.

**Actions:** Retry reconciliation or refresh provider status where supported; issue/refund only for explicitly authorized roles and according to provider/API workflow. Require amount, reason, and confirmation; record actor and provider response reference. Never provide a UI action that directly marks an unverified payment as paid.

**Responsive:** On mobile, show order cards with status and amount; place provider references and event details in a labeled detail view. Do not horizontally overflow critical actions.

## 6. Cross-screen language and content rules

- UI locale and content locale are independent preferences. A user may use English UI while reading Hindi study content.
- Preserve language choice across public pages, sign-in, and student screens; never change locale merely because a translated content item is missing.
- When a translation is unavailable, state “Available in English” (or the applicable language) and let the user choose whether to view it; never show an empty block.
- Dates, times, currency, and numerals follow locale conventions while retaining unambiguous exam/test identifiers.
- Review every screen with longer Hindi strings, font fallback, mixed Latin acronyms, and low-width layouts.
- Avoid jargon where possible. If “percentile”, “negative marking”, or “validity” is used, provide a short explanation at the point of use.

## 7. Interaction, responsive, and accessibility acceptance

- Core task flows work at 320 px width, 200% zoom, keyboard only, and common screen readers.
- Every primary action has a single clear label; links and buttons have correct semantics.
- Loading and sync states are truthful; no saved/paid/submitted success message appears before server confirmation.
- Filter state, selected language, and form entries persist sensibly through navigation and recoverable errors.
- Admin role restrictions are reflected in UI and independently enforced server-side.
- Test-taking controls remain reachable and unobstructed on mobile; timer and save-state are perceivable without color.
- Result charts and admin metrics have text/table alternatives.
- Public pages use semantic headings, descriptive links, and localized metadata; authenticated/admin/test pages are not search-indexed.
- Destructive actions, payment changes, test publication, result correction, and account suspension have explicit consequences and an audit trail.
- Validate on small and large mobile, tablet, desktop, Hindi/English, slow network, and reduced-motion settings.

## 8. Suggested design handoff order

1. Confirm this screen specification and any business-rule dependencies.
2. Create low-fidelity flows for catalog → test detail → instructions → attempt → result, and sign-in → dashboard.
3. Create high-fidelity desktop/mobile frames for the student flows and test interface.
4. Design admin content authoring and payment reconciliation around the approved role matrix.
5. Build and document shared components/states, then validate usability with aspirants in both languages.
6. Only after usability and acceptance criteria are met, translate approved screens into frontend implementation.
