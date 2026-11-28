# MASTER PROMPT 03 — RANKBOOK COMPLETE WEBSITE (WEB MVP)

Act as a Senior Full-Stack Engineer, Product Designer, and Application Architect. Build the **RANKBOOK web MVP** using the approved project and design documents in this workspace.

## 1. Source of truth

Read these documents before implementation:

- `RANKBOOK-Project-Blueprint.md`
- `RANKBOOK-UI-UX-Design-System.md`
- `RANKBOOK-UI-UX-Screen-Specifications.md`

Follow their brand identity, product rules, security requirements, screen behavior, mobile-first layouts, and MVP/Phase 2/Phase 3 boundaries. If details conflict, follow this prompt for scope and the blueprint for business rules; surface any unresolved conflict instead of silently inventing a rule.

## 2. Goal

Deliver a cohesive, responsive, bilingual RANKBOOK website that can run locally and demonstrates real end-to-end MVP workflows. This is a web-first product. Build the public website, student application, and administrative application, backed by an API and MySQL database where the environment supports it.

The website must feel like one independent, premium Indian EdTech brand:

**RANKBOOK — Your Rank, Our Mission.**

Use the approved navy/gold design system, white/light-grey surfaces, clean typography, restrained shadows, accessible interactions, and reusable components. Do not copy generic templates or introduce unrelated branding.

## 3. Scope boundaries

### Implement in this web MVP

- SEO-friendly public pages and exam/test-series discovery.
- English and Hindi interface support with a visible, persistent language choice.
- Student phone-OTP authentication flow, profile, exam preferences, and session handling.
- Exam/category/subject/chapter catalog.
- Free and paid test-series catalog and access states.
- Admin content workflows for questions, tests, exams, study materials, students, and payments.
- Single-select MCQ test lifecycle: instructions, attempt creation, question navigation, answer saving, timer, submission, server-side evaluation, result review, and rank/percentile where cohort data allows.
- Student dashboard, history, analytics summary, profile, material library, PYQ listing, current affairs, orders, and support entry point.
- Payment checkout integration through a provider adapter with verified webhooks, idempotency, and entitlement fulfillment. Use provider sandbox/test mode when credentials are configured. Never fake a successful payment.
- Secure, authorized access to private study files using short-lived URLs or a clearly documented local development equivalent.
- Seed/demo content sufficient to explore every implemented route locally.

### Explicitly defer

- Flutter/Android application.
- Microservices, Kubernetes, and multi-region infrastructure.
- Live classes/video streaming, proctoring, social features, adaptive/AI learning, subscriptions, referrals, and advanced coupon campaigns.
- Question formats beyond single-select MCQ unless already present and straightforward to support without compromising the MVP.
- Production claims for integrations that require credentials, provider approval, legal review, or deployment configuration.

## 4. Architecture and technology

First inspect the workspace, existing source, package manager, available runtimes, and installed dependencies. Preserve existing work and follow existing project conventions where practical. Do not overwrite or delete unrelated files.

If the workspace contains no application code, initialize a maintainable TypeScript monorepo or similarly clear workspace with:

- **Student/public web:** Next.js + TypeScript.
- **Admin web:** React + TypeScript, either a separate app or a clearly separated admin area.
- **API:** Node.js + TypeScript modular monolith, preferably NestJS, exposing versioned REST endpoints under `/v1`.
- **Database:** MySQL with migrations and seed scripts.
- **Shared contracts:** typed API schemas/contracts where useful.
- **Tests:** unit, integration, and browser/end-to-end tests for critical flows.

Do not add Redis, complex infrastructure, or unnecessary abstraction unless an identified requirement needs it. Store secrets only in environment variables; provide a safe `.env.example` with placeholders, never real credentials.

## 5. Required routes and screens

Build and connect the following screens, adapting the approved screen specifications:

### Public

1. Homepage
2. Exam categories
3. Exam details
4. Test-series listing
5. Test-series details
6. Pricing
7. Study material library entry/public discovery
8. PYQ library
9. Current affairs list and article
10. About, contact/help, terms, privacy, and refund-policy pages (clearly marked as drafts requiring business/legal review if final policy text is unavailable)

### Authentication and student

11. Login/OTP verification
12. Registration/onboarding
13. Student dashboard
14. Profile/preferences/security
15. Mock-test instructions
16. Online exam interface
17. Test result and answer review
18. Student orders/entitlements
19. Support entry/ticket view

### Admin

20. Admin dashboard
21. Question management and editor
22. Test/test-series management and publishing workflow
23. Student management
24. Payment/order management
25. Exam taxonomy management
26. Study material/current affairs management where practical for the MVP
27. Role-aware navigation and staff access controls

All routes need responsive layouts and coherent loading, empty, error, success, and access-denied states. No dead-end buttons or links: implement the action, disable it with a clear explanation if intentionally unavailable, or remove it.

## 6. Required business behavior

### Authentication and authorization

- Follow the blueprint’s OTP/session approach. If no SMS provider credentials exist, provide a clearly labeled local development OTP mechanism that cannot be mistaken for production and is disabled in production configuration.
- Keep authorization on the server. Enforce student ownership, admin roles, and permission checks on every protected endpoint.
- Use secure cookie/session practices for browser authentication; do not keep long-lived auth tokens in `localStorage`.
- Add rate limits and expiry/attempt controls for OTP flows.

### Content lifecycle

- Support draft, review, published, and archived states as appropriate.
- Published question and test versions are immutable. Changes create a new version.
- Validate required question answers, language availability, marks, and test configuration before publishing.
- Never return answer keys in student-facing API responses.

### Test engine

- Server creates and owns attempt state, start time, deadline, access decisions, answer persistence, submission, and evaluation.
- Client timer is display-only; server time is authoritative.
- Answer saves return acknowledged persistence state. Handle retry/idempotency and stale/concurrent updates clearly.
- Submission is idempotent. Timeout policy follows the blueprint: evaluate answers durably saved before deadline.
- Evaluate against the immutable version associated with that attempt.
- Implement scoring from configured correct/wrong marks; unanswered questions score zero unless configured otherwise.
- Provide understandable result metrics and do not invent rank/percentile for insufficient or unavailable cohorts. Label provisional results.

### Payments and entitlements

- API determines price and creates orders; never trust a client-supplied amount.
- Verify provider webhooks using the required signature procedure and raw payload; validate payment/order/amount/currency association.
- Webhook processing and entitlement fulfillment are idempotent and transactional.
- Browser redirect is not proof of payment. Never grant access based on a client success page.
- If provider credentials are absent, implement a safe mock/test adapter only for local development, clearly labeled as simulated and impossible to enable in production.
- Do not store card details or provider secrets.

### Study materials

- Protect private files. Authorize first, then issue short-lived access.
- Do not expose private storage keys or permanent public URLs.
- In local development, provide a documented local file adapter with path traversal protection.

## 7. UI and content quality

- Use tokens/components from the approved design-system document. Reuse typography, button, card, form, table, navigation, status, dialog, and dashboard patterns.
- Test desktop, tablet, and mobile layouts; Hindi text wrapping and font fallback must work.
- Use semantic headings, visible keyboard focus, accessible labels, sufficient contrast, and touch targets of at least 44×44 CSS pixels.
- Do not use fake testimonials, fake scarcity, unsupported success/rank guarantees, unofficial seals/logos, or misleading discounts.
- Keep UI language separate from study-content language. Clearly identify when a translation is unavailable; never silently substitute.
- Public content pages should be crawlable and have page titles/descriptions; authenticated, test, result, and admin pages must be private/noindex.
- Optimize public page performance and avoid unnecessary client-side JavaScript, large imagery, and motion.

## 8. Data and API expectations

Implement migrations and relational models corresponding to the blueprint’s core entities: users/sessions, roles/permissions, exam taxonomy, questions/versions/translations/options/answers, series/tests/versions, products/orders/payments/entitlements, attempts/answers/results, materials, current affairs, support, and audit records.

Use foreign keys, indexes, unique constraints, UTC timestamps, integer paise for money, and decimal score precision. Use transactions for payment fulfillment, attempt submission/evaluation, and other multi-record state changes.

Provide:

- Versioned REST endpoints and request validation.
- Consistent error response format with request/correlation ID.
- API documentation (OpenAPI or equivalent).
- Cursor or page-based pagination for lists.
- Idempotency for payment events, order creation, attempt start, and submission.
- Audit logging for sensitive administrative operations.

## 9. Seed data and local developer experience

Provide safe fictional seed data covering multiple exam categories (e.g. UPSC, SSC, Banking, Railway, Defence, Teaching, State PCS), sample subjects, bilingual MCQs where available, one free test, one paid series, result examples, and demo admin/student users.

Document:

- Prerequisites and supported runtime versions.
- Install, configure, migrate, seed, run, and test commands.
- Local OTP and simulated-payment behavior and its production safeguards.
- Required environment variables and provider setup.
- How to access student and admin demo flows.
- Known limitations and integrations requiring credentials.

Do not include real personal data or production credentials.

## 10. Testing and verification

Use the smallest relevant test commands while developing, then verify the complete critical paths:

1. Public visitor browses exam → series → details.
2. Student registers/signs in → finds a free test → completes and submits → views result.
3. Student attempts paid checkout → verified test-mode payment → entitlement appears; failed/unverified payment grants no access.
4. Student cannot access another student's result/order/attempt.
5. Editor creates question/test draft → validation/review → publishes immutable version.
6. Published question edits do not change previous attempt scoring.
7. Admin without permission cannot publish, refund, or change protected records.
8. OTP and payment webhook replay/rate-limit/idempotency behavior.
9. Responsive and bilingual checks on key pages and test-taking flow.

Run and report lint, type-check, tests, and production build. Fix issues caused by the implementation. Do not claim validation that was not actually run.

## 11. Implementation workflow and communication

1. Inspect the repository and read all three source documents.
2. Summarize the current workspace, implementation plan, assumptions, and any blocking conflict before making broad architectural changes.
3. Implement incrementally, preserving all unrelated work.
4. Keep documentation and `.env.example` in sync with actual implementation.
5. Report what is implemented, how to run it, test/build outcomes, incomplete integrations, and next recommended work.

Do not stop after producing a plan or static mockup: deliver a working local MVP where the environment permits. Do not claim the product is production-ready merely because it runs locally. Clearly identify deployment, provider credentials, legal review, security review, content QA, and operational work still required.

## 12. Completion criteria

The task is complete only when:

- A new developer can follow the documented commands to run the application locally.
- Public, student, and admin routes render and are visually consistent with the approved system.
- Critical free-test and admin content workflows operate against persisted data.
- Payment flow is verified in provider test mode when configured, or explicitly simulated only in local development.
- Server-side access control, scoring, and payment verification are implemented and covered by tests.
- No critical flow is represented as successful solely by hard-coded frontend state.
- Automated checks pass, or any environment blocker and exact failing check is clearly reported.

**Start by inspecting the workspace. Do not install dependencies or replace project configuration until you have identified what is already present.**
