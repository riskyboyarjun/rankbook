# RANKBOOK — Project Blueprint

**Brand:** RANKBOOK  
**Tagline:** Your Rank, Our Mission.  
**Market:** India | **Languages:** Hindi and English | **Business model:** Free + paid test series  
**Status:** Architecture and planning baseline; implementation has not started.

## 1. Executive recommendation

Build RANKBOOK first as a **responsive web product backed by a modular monolith**. Use one versioned REST API, one MySQL database, and a separate admin web application. Keep the public/student website SEO-friendly. Build Android in Flutter after the web product, content workflow, and APIs have been validated by real students.

Recommended initial stack:

- **Student/public web:** Next.js, TypeScript, server-rendered public pages, responsive student application.
- **Admin web:** React + TypeScript (Vite is sufficient); private, authenticated application.
- **Backend:** Node.js + TypeScript + NestJS REST API. Organize by business module; deploy as one service initially.
- **Database:** Managed MySQL with migrations and point-in-time/automated backups.
- **Files:** Private cloud object storage for PDFs and media; signed, short-lived downloads where appropriate.
- **Payments:** Razorpay or another eligible Indian payment provider, behind a provider adapter. Verify every payment on the server using signed webhooks and provider API verification.
- **Authentication:** OTP-based phone login; short-lived access JWT and rotating, revocable refresh token. Add email login only if product research supports it.
- **Operations:** Managed hosting, CDN/WAF, centralized logs, error monitoring, automated deployments, and a separate staging environment.
- **Redis:** Add when measured workload needs shared rate limits, job queues, or caching; do not make it an MVP dependency.

Do **not** begin with microservices, Kubernetes, a custom payment system, a real-time proctoring system, or a full native mobile build. These increase cost and operational risk before product-market fit. Keep module boundaries and interfaces clear so components can be extracted later if evidence justifies it.

## 2. Assumptions, decisions, and open requirements

### Planning assumptions

1. RANKBOOK is a single India-focused consumer platform, not a multi-institute SaaS.
2. One student account can enroll in many examinations and purchase multiple products.
3. Each test has a published version/snapshot; editing a question after an attempt must not change that attempt's evaluation.
4. The first release is web-first and supports current desktop and mobile browsers. Android is a later release.
5. Exam types, subjects, chapters, languages, question types, marks, and negative marking are configurable data, not code branches for each exam.
6. Initial content is managed by RANKBOOK staff. Bulk upload/import can be phased in after the content format is proven.
7. Taxes, invoices, refund rules, privacy notices, retention periods, and provider contracts must be reviewed by qualified Indian legal/accounting advisers before launch.

### Resolve before implementation

- Which launch examinations and language combinations are in the first paid catalog?
- Do students use phone OTP only, or phone plus email? Is a guardian/minor flow required?
- Which question types are required at launch: single-select only, or multi-select, numerical, passage-based, matching?
- Will a test have sections, sectional timing, sectional cutoffs, or only an overall duration?
- Are paid products one-time purchases, subscriptions, bundles, or some combination? What validity and refund rules apply?
- Are live classes, video lessons, doubt resolution, downloadable notes, or only tests/material in scope?
- What launch-day traffic/concurrency and content volume should the first capacity plan target?
- Is rank global across all attempts, first attempt, or best attempt? Rank rules must be shown clearly to students.
- Which languages will content be authored in, and how should a question behave when its translation is unavailable?
- Who approves question edits, answer keys, result corrections, refunds, and admin access?

Defaults in this document are deliberately conservative and should be confirmed before detailed estimation.

## 3. Product requirements document (PRD)

### Product vision

Give Indian competitive-exam aspirants a reliable, accessible place to practice exam-aligned tests, understand performance, and access curated study resources in Hindi or English. RANKBOOK remains an independent brand.

### Users and jobs to be done

| User | Primary need |
|---|---|
| Visitor | Understand RANKBOOK, compare test series, inspect sample tests, and register |
| Student | Find relevant tests/material, practice under realistic conditions, learn from results, and manage purchases |
| Content editor | Create and review accurate questions, tests, explanations, and study resources |
| Support operator | Find a student's order/attempt and resolve routine questions without unnecessary access |
| Admin/owner | Configure exams, catalog, access, users, payments, reports, and staff permissions |

### Product outcomes and metrics

Track a small set of useful events with privacy-conscious analytics:

- Acquisition: landing-page visits, signup conversion, organic search traffic.
- Activation: first test started/completed, time to first completed test.
- Learning: tests completed per active student, repeat practice, improvement by topic.
- Commerce: product-page-to-checkout conversion, payment success, refunds, renewal/repeat purchases.
- Reliability: API availability/latency, test submission success, payment-webhook processing delay, support resolution time.

Do not optimize for leaderboard engagement alone; surface rankings with context and avoid exposing unnecessary personal information.

### MVP scope (launch)

- SEO-friendly marketing pages, exam/category pages, pricing/catalog, FAQs, contact/legal pages.
- Hindi/English UI localization and translated content where available, with explicit language selection.
- Phone OTP signup/login, profile, account settings, logout/session revocation.
- Exam/category/subject/chapter catalog; search/filter for available tests.
- Admin-managed question bank and test series; draft/review/publish states.
- Single-select MCQ test experience with timer, question palette, answer save, mark-for-review, and server-side evaluation.
- Free tests and one-time paid test-series access with validity/entitlement checks.
- Provider-hosted checkout or provider-supported checkout; verified payment and webhook-driven fulfillment.
- Result summary, answer review/explanations when configured, topic-level analytics, and defined ranking rules.
- Admin roles, audit trail for sensitive changes, basic support workflow, operational reporting.
- Private PDF storage with authorized, expiring access links.
- Automated database backups, monitoring, rate limits, staging, and recovery procedure.

### Phase 2

- Flutter Android app using the same API and business rules.
- More question types (numerical, multi-select, passage/caselet), section timers and configurable cutoffs.
- Coupons, bundles, referrals, richer notification preferences, scheduled current affairs publishing.
- Bulk question import with validation/preview; richer analytics and exports.
- Customer support ticketing, refund tooling, invoices, and self-serve purchase history enhancements.
- Redis-backed queues/cache if measured load or job volume requires it.
- Additional regional languages and content operations tooling.

### Phase 3

- Adaptive practice/recommendations, personalized learning plans, advanced cohort analytics.
- Live classes/video, doubt workflows, discussion features, or AI-assisted learning only after product validation.
- Proctoring or anti-cheat capabilities only if the exam use case and legal/privacy review justify them.
- Multi-region or service decomposition only when availability, team ownership, or measured scale requires it.

### Out of scope for initial launch

Custom payment processing, guaranteed real-exam rank predictions, high-stakes remote proctoring, social feed, live streaming, microservices, Kubernetes, and a full-featured offline exam engine.

## 4. Software requirements specification

### System context

The client applications call a versioned API over HTTPS. The API owns business rules and persists data in MySQL. It integrates with OTP/SMS, payment, email/push (later), and object storage providers. Webhooks enter the API and are verified before changing order/payment state.

### Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | A visitor can browse public pages and published exam/test-series content without authentication. |
| FR-02 | A student can request and verify an OTP, create/sign into an account, manage profile/language, and revoke sessions. |
| FR-03 | An authorized content editor can create and maintain exam categories, exams, subjects, chapters, questions, tests, and study material. |
| FR-04 | Content follows draft → review → published/archived states; only published content is student-visible. |
| FR-05 | A student can discover tests by exam, subject, type, access, and availability. |
| FR-06 | The server checks free eligibility or an active entitlement before allowing a test attempt. |
| FR-07 | The test engine records a server-created attempt, autosaves answers, enforces configured timing, and accepts an idempotent final submission. |
| FR-08 | The server evaluates an attempt against an immutable test/question snapshot and stores a reproducible result. |
| FR-09 | A student can view score, accuracy, time, configured rank/percentile, and permitted explanations. |
| FR-10 | The system grants a paid entitlement only after verified payment success and maintains a complete order/payment history. |
| FR-11 | An administrator can apply role/permission checks; sensitive admin actions are auditable. |
| FR-12 | Authorized students can access protected material through expiring links; public storage URLs are not exposed. |
| FR-13 | The system can send transactional OTP/payment/test notifications through configured providers; delivery failure is observable and retryable. |
| FR-14 | Staff can search support-relevant user/order/attempt records according to role, without exposing payment secrets. |
| FR-15 | The system supports English and Hindi UI strings, locale-aware dates/numbers, and language-specific content. |

### Non-functional requirements and acceptance targets

Targets are initial service objectives, to be measured and revised after traffic is known.

| Area | Requirement / initial target |
|---|---|
| Availability | 99.5% monthly availability for MVP, excluding planned maintenance and provider outages; define public status/incident process. |
| Performance | Public pages should meet Core Web Vitals goals on representative mobile networks; API read p95 under 500 ms and routine writes p95 under 800 ms under agreed test load. |
| Correctness | Evaluation is deterministic from the attempt's stored test snapshot; duplicate submissions/webhooks do not duplicate results or entitlements. |
| Security | HTTPS, secure secrets, least-privilege access, input validation, rate limiting, audit events, dependency updates, and periodic security review. |
| Privacy | Collect only needed personal data; publish purpose, retention, deletion, and contact policies; restrict internal access. |
| Localization | No user-facing string is hard-coded into a single-language-only interface; UI and content language are separately modeled. |
| Accessibility | Keyboard navigation, visible focus, semantic labels, sufficient contrast, and screen-reader-friendly test controls. |
| Compatibility | Current major mobile/desktop browsers; test low-bandwidth and small-screen flows. |
| Recovery | Automated daily backups at minimum; define point-in-time recovery/RPO and recovery-time objective with cloud provider and test restores. |
| Maintainability | TypeScript, schema migrations, automated checks, module ownership, API documentation, and staging before production. |
| Scalability | Scale API instances horizontally behind a load balancer; avoid application-local session state and local persistent file storage. |

## 5. Sitemap and application modules

### Public website sitemap

```text
/
├── /exams
│   └── /exams/{exam-slug}
│       ├── /subjects/{subject-slug}
│       └── /test-series/{series-slug}
├── /test-series
│   └── /test-series/{series-slug}
├── /free-tests
├── /study-material
├── /current-affairs
│   └── /current-affairs/{article-slug}
├── /about
├── /contact
├── /help (public FAQs)
├── /login
├── /register (or combined phone sign-in)
├── /terms
├── /privacy
├── /refund-policy
└── /accessibility
```

Only published and indexable content should be indexed. Authenticated pages, checkout state, student results, and admin screens must not be indexed.

### Student dashboard

```text
/app
├── /home (continue learning, upcoming/recommended tests)
├── /my-exams
├── /tests
│   ├── /available
│   ├── /series/{series-id}
│   ├── /attempt/{attempt-id} (test-taking; noindex)
│   └── /results/{attempt-id} (private; noindex)
├── /analytics (overall, exam, subject, chapter)
├── /materials
├── /current-affairs
├── /orders
├── /notifications
├── /support
└── /profile (language, exam preferences, sessions, account)
```

### Admin modules

- Overview: operational counts, failed payments/webhooks, content awaiting review.
- Taxonomy: categories, exams, subjects, chapters, tags.
- Content: questions, explanations, translations, test composition, series, material, current affairs.
- Publishing: preview, validation, review/approval, scheduled publishing, archive.
- Students: search, account status, exam preferences, support context; minimize sensitive data.
- Commerce: products, pricing, orders, payment state, entitlements, coupons (Phase 2), refunds (permission-gated).
- Results: test configuration, attempt lookup, result correction policy and audit record.
- Notifications/support: templates, delivery status, tickets (MVP basic).
- Staff access: roles, permissions, session revocation.
- Audit/reporting: admin activity, content changes, sales and completion reports.

## 6. Core business rules

### Catalog and access

- A **test series** is a sellable or free collection of tests. A **product** represents a purchasable offering and defines price, currency, validity, and entitlement scope.
- An entitlement grants access to a series or explicitly scoped content from `valid_from` to `valid_until` (or indefinitely when allowed). Verify it on the server for every protected action.
- Free tests are explicitly marked free; do not infer free access from a zero price alone.
- A free-test attempt limit, if desired, is configured per test/user/time window and enforced transactionally.
- The UI may display access status but cannot authorize access; the API makes the decision.

### Test lifecycle

1. Editor creates a draft test and selects published questions/versions.
2. Validation checks duration, question count, marks, answer keys, language availability, and access configuration.
3. Reviewer approves; publication creates an immutable version/snapshot.
4. At attempt creation, API confirms publication window and access; it stores the version and test rules.
5. Student answers are upserted against the attempt. Autosaves are acknowledged only after durable persistence.
6. Student submits, or server closes the attempt at deadline. Submit is idempotent.
7. Evaluation uses the stored snapshot and answers, not mutable current question data.
8. Result and leaderboard aggregation are recalculated safely if corrections are made; all corrections are auditable.

### Test engine workflow

- **Start:** `POST /v1/attempts` with test ID and idempotency key. Server checks user, availability, entitlement, attempt limit, and concurrent-attempt policy. It creates attempt with server time, deadline, test version, randomized question order/option order if enabled, and returns only the student-facing question payload. Never send correct answers to the client.
- **Resume:** `GET /v1/attempts/{id}` verifies ownership and active state; returns remaining time calculated from server timestamps and saved answers.
- **Save:** `PUT /v1/attempts/{id}/answers/{questionId}` validates question membership and answer shape, upserts answer, increments version, and returns acknowledged state. Client retries use idempotent semantics.
- **Heartbeat (optional):** a lightweight endpoint can record last activity; it is not the source of truth for timing.
- **Submit:** `POST /v1/attempts/{id}/submit` locks/claims the attempt, accepts final answer payload only if API supports a final batch, persists it, marks submitted, and evaluates in a transaction or durable job. Repeated request returns the same final state/result.
- **Timeout:** a scheduled worker closes expired attempts. A submit arriving after deadline follows one documented rule (recommended: accept only answers persisted before deadline and auto-submit saved state).
- **Result:** student can read only their own result; permitted answer explanations are returned according to test configuration.

If network loss occurs, the client can temporarily retain unsent answers locally, clearly show unsaved state, and retry. Do not promise offline test completion in MVP; device clock is never authoritative.

### Result and rank logic

Store test-wide defaults and, if required, per-question marks. Example scoring formula:

`score = (correct_count × marks_correct) − (wrong_count × marks_wrong) + (partial_credit_if_configured)`

- Unanswered questions score zero unless the exam rule explicitly differs.
- Precision and rounding are configured (recommended: store `DECIMAL`, calculate at full configured precision, display two decimals).
- Store counts for correct, wrong, unanswered, attempted; accuracy = correct / attempted × 100, with zero when attempted is zero.
- Store time taken from server timestamps, capped by allowed duration.
- If a question is invalidated, apply an explicitly selected policy (e.g. award marks to all or remove from denominator) and record a result revision; never silently alter historic results.
- Rank scope is per test version/attempt cohort and only includes eligible completed attempts. Recommended default: rank by score descending, then completion time ascending as tie-break for ordering, while **sharing competition rank for equal scores** (`1, 2, 2, 4`). State this rule to users. Avoid claiming a rank until the leaderboard cohort is closed or label it provisional.
- Percentile should be defined consistently, for example `100 × (number of eligible scores strictly below this score + 0.5 × number equal) / eligible_count`; document the convention and handle empty cohorts.
- “Best score” vs “latest attempt” is a product choice. MVP recommendation: show each attempt separately and identify best score; define series progress separately.

## 7. Payment and commerce workflow

1. Student requests checkout for a published product.
2. API calculates authoritative price/discount/tax and creates a pending order with a unique order number; client-supplied amount is ignored.
3. API creates a provider order and returns only required checkout details.
4. Provider handles payment. Browser redirect/success screen is informational, not proof of payment.
5. Provider webhook signature is verified against the raw request body and secret. Enforce idempotency using provider event/payment IDs.
6. API verifies provider order/payment association and amount/currency; on confirmed success, update payment/order and create entitlement in a database transaction.
7. Send receipt/confirmation and expose order state in the student account. On failure, do not grant access.
8. Reconciliation job compares local pending/failed records with provider status. Refund/revocation is a controlled, audited workflow.

Use explicit states, e.g. order `pending_payment → paid | failed | cancelled | partially_refunded | refunded`; payment has provider-specific status and references. Handle delayed webhooks, duplicate/out-of-order events, abandoned checkout, partial refunds, and reconciliation. Never store card data or payment credentials.

## 8. Data model, database schema, and ERD

Use MySQL InnoDB, UTC `DATETIME(3)` timestamps, `BIGINT`/UUID identifiers as a consistent project decision, foreign keys, explicit unique constraints, and soft archive fields only where history must remain. Prefer normalized relational tables; use JSON only for provider payloads or genuinely variable metadata, not core relationships. Prices use integer paise; scores use `DECIMAL`.

### Main entities and suggested columns

`users` — id, phone_e164 (unique), email (nullable unique), display_name, locale, status, created_at, updated_at, deleted_at. Store only necessary profile fields.

`auth_sessions` — id, user_id, refresh_token_hash, device_label, expires_at, revoked_at, created_at. `otp_challenges` — id, phone_e164, code_hash/provider_ref, purpose, expires_at, attempts, consumed_at, created_at. Apply strict expiry and rate limits; do not persist plaintext OTP.

`roles` — id, name unique. `permissions` — id, key unique. `user_roles` — user_id, role_id. `role_permissions` — role_id, permission_id. `admin_audit_logs` — id, actor_user_id, action, entity_type, entity_id, before_summary, after_summary, request_id, created_at. Avoid placing secrets or full sensitive payment payloads in audit logs.

`exam_categories` — id, slug unique, sort_order, status. `exams` — id, category_id, slug unique, code, status, sort_order. `subjects` — id, exam_id, slug, sort_order, status. `chapters` — id, subject_id, parent_id nullable, slug, sort_order, status. Enforce unique slugs within parent scope and index foreign keys.

`localized_contents` — id, entity_type, entity_id, locale, title, description, body, slug nullable, seo_title, seo_description; unique(entity_type, entity_id, locale). For high-integrity deployments use typed localized tables instead of polymorphic references; the polymorphic form is simpler but cannot have a conventional FK to every entity. Choose one approach before migrations.

`questions` — id, subject_id, chapter_id nullable, type, difficulty, status, created_by, reviewed_by nullable, created_at, updated_at. `question_versions` — id, question_id, version_no, marks_correct, marks_wrong, explanation_visibility, created_at, unique(question_id, version_no). `question_translations` — id, question_version_id, locale, prompt, explanation, unique(question_version_id, locale). `question_options` — id, question_version_id, option_key, sort_order. `question_option_translations` — option_id, locale, text. `question_answers` — question_version_id, answer_key/value (restricted access; never included in student API response). Adapt answer storage to supported question types and validate shape by type.

`test_series` — id, exam_id, slug, status, published_at. `tests` — id, test_series_id nullable, code, status, access_type, available_from, available_until. `test_versions` — id, test_id, version_no, duration_seconds, total_questions, marks_correct_default, marks_wrong_default, shuffle_questions, shuffle_options, result_visibility, published_at. `test_version_questions` — test_version_id, question_version_id, position, section_id nullable, marks_correct_override nullable, marks_wrong_override nullable. `test_sections` — id, test_version_id, name, position, duration_seconds nullable, cutoff nullable.

`products` — id, product_type, target_id, title, price_paise, currency, validity_days nullable, status. `orders` — id, user_id, order_number unique, subtotal_paise, discount_paise, tax_paise, total_paise, currency, status, created_at. `payments` — id, order_id, provider, provider_order_id, provider_payment_id nullable, amount_paise, currency, status, verified_at, created_at. Unique provider event/payment identifiers where applicable. `payment_webhook_events` — id, provider, provider_event_id, received_at, processed_at, status, failure_code; unique(provider, provider_event_id). `entitlements` — id, user_id, product_id, target_type, target_id, source_order_id nullable, valid_from, valid_until nullable, revoked_at, created_at.

`attempts` — id, user_id, test_id, test_version_id, status, started_at, deadline_at, submitted_at, submitted_reason, score, correct_count, wrong_count, unanswered_count, time_taken_seconds, result_revision, created_at. Index `(test_version_id, status, score)` and `(user_id, started_at)`. `attempt_question_orders` — attempt_id, question_version_id, position. `attempt_answers` — id, attempt_id, question_version_id, answer_payload, is_marked_review, saved_at, answer_version; unique(attempt_id, question_version_id). `attempt_results` — attempt_id, score, accuracy, percentile nullable, rank nullable, eligible_count, evaluated_at, algorithm_version; unique(attempt_id). `leaderboard_aggregates` (optional once load requires it) — test_version_id, attempt_id, rank, percentile, computed_at.

`materials` — id, exam_id, subject_id nullable, chapter_id nullable, status, storage_key, mime_type, size_bytes, checksum, created_by, published_at. `material_translations` — material_id, locale, title, description. `current_affairs_items` — id, status, published_at, scheduled_at; localized title/body in localized content or typed translations.

`coupons` — id, code unique, discount_type, discount_value, starts_at, ends_at, max_redemptions, per_user_limit, status. `coupon_redemptions` — id, coupon_id, user_id, order_id, redeemed_at; uniqueness rules prevent duplicate redemptions.

`notifications` — id, user_id, channel, template_key, payload, status, provider_ref, sent_at, created_at. `support_tickets` — id, user_id, category, status, assigned_to nullable, subject, created_at, updated_at. `support_messages` — id, ticket_id, sender_user_id, body, created_at.

### Entity relationship diagram

```text
exam_categories 1──* exams 1──* subjects 1──* chapters
                                      └──* questions 1──* question_versions
                                                        ├──* question_translations
                                                        ├──* question_options
                                                        └──1 question_answers
test_series 1──* tests 1──* test_versions 1──* test_version_questions *──1 question_versions
users 1──* attempts *──1 test_versions
attempts 1──* attempt_answers *──1 question_versions
attempts 1──1 attempt_results
users 1──* orders 1──* payments
orders 1──* entitlements *──1 products
users 1──* entitlements
users *──* roles *──* permissions
users 1──* auth_sessions
users 1──* support_tickets 1──* support_messages
```

Test/question versions are immutable once published and referenced by attempts. This is the key historical-correctness boundary.

## 9. REST API structure

Base path `/v1`; JSON over HTTPS; consistent error body `{ "error": { "code": "...", "message": "...", "requestId": "..." } }`; pagination uses `limit` and opaque `cursor` for large lists. Validate request schemas and return appropriate 4xx/5xx. Document with OpenAPI.

| Area | Example endpoints |
|---|---|
| Auth | `POST /auth/otp/request`, `POST /auth/otp/verify`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/logout-all`, `GET /me`, `PATCH /me` |
| Public catalog | `GET /exam-categories`, `GET /exams`, `GET /exams/{slug}`, `GET /test-series`, `GET /test-series/{slug}`, `GET /tests?examId=&accessType=` |
| Student home | `GET /dashboard`, `GET /me/exams`, `PUT /me/exams/{examId}` |
| Test attempts | `POST /attempts`, `GET /attempts/{id}`, `PUT /attempts/{id}/answers/{questionId}`, `POST /attempts/{id}/submit`, `GET /attempts/{id}/result`, `GET /me/attempts` |
| Materials/current affairs | `GET /materials`, `GET /materials/{id}/access`, `GET /current-affairs`, `GET /current-affairs/{slug}` |
| Commerce | `GET /products`, `POST /orders`, `GET /orders/{id}`, `POST /orders/{id}/checkout`, `GET /me/entitlements` |
| Payment webhook | `POST /webhooks/payments/{provider}` |
| Support | `POST /support/tickets`, `GET /support/tickets`, `GET /support/tickets/{id}`, `POST /support/tickets/{id}/messages` |
| Admin taxonomy/content | `/admin/exams`, `/admin/subjects`, `/admin/chapters`, `/admin/questions`, `/admin/test-series`, `/admin/tests`, `/admin/materials` (CRUD with review/publish actions) |
| Admin operations | `/admin/users`, `/admin/orders`, `/admin/payments`, `/admin/attempts`, `/admin/reports`, `/admin/roles`, `/admin/audit-logs` |

Require idempotency keys for order creation, attempt start/submission, and other retry-sensitive operations. Enforce ownership and RBAC in service/API layer, not only in UI. Avoid returning internal answer keys from any student endpoint.

## 10. Authentication and authorization

- Phone OTP is the recommended MVP identity flow. Normalize to E.164; rate-limit by phone, IP, and device signals; use provider delivery and short expiry; never reveal whether an account exists unnecessarily.
- Verify OTP server-side; store challenge hash or provider reference, enforce attempt/expiry limits, and invalidate after success.
- Issue short-lived signed access JWTs (e.g. 5–15 minutes) and opaque rotating refresh tokens stored hashed in `auth_sessions`. Revoke refresh sessions on logout, suspicious activity, password/phone change, or admin action.
- Browser: refresh token in `HttpOnly`, `Secure`, `SameSite` cookie; protect cookie-authenticated state-changing requests against CSRF. Do not store long-lived tokens in `localStorage`.
- Flutter: use platform secure storage for refresh token and same API/session rules.
- Authorization: roles map to permissions (`content.read`, `content.write`, `content.publish`, `payments.refund`, `users.suspend`, etc.). Deny by default; separate author/reviewer/publisher where feasible; enforce sensitive actions server-side.
- Student records are owner-scoped. Support/admin access is permission-gated and audited. Use MFA for privileged staff where feasible.

## 11. Frontend and service structure

### Next.js student/public application

```text
apps/web/
├── app/                 # routes, layouts, loading/error boundaries
├── components/          # shared UI, navigation, form controls
├── features/            # auth, catalog, tests, results, profile
├── i18n/                # locales, messages, language routing
├── lib/                 # API client, validation, analytics
├── hooks/
├── styles/
└── tests/
```

Use server rendering/static generation for public SEO pages, and client interaction where needed for the test-taking UI. Keep API secrets out of the browser. Establish accessible design tokens and components before duplicating UI patterns.

### Admin React application

```text
apps/admin/
├── src/
│   ├── app/             # router, guards, app shell
│   ├── features/        # taxonomy, questions, tests, commerce, users
│   ├── components/
│   ├── api/
│   ├── auth/
│   ├── permissions/
│   └── tests/
└── ...
```

Admin UI is not a security boundary; all permissions are rechecked by the API.

### Node/NestJS modular monolith

```text
apps/api/
├── src/
│   ├── main.ts
│   ├── common/          # guards, pipes, filters, logging, errors
│   ├── auth/
│   ├── users/
│   ├── exams/
│   ├── content/         # questions, materials, current affairs
│   ├── tests/           # publication, versions, attempts, evaluation
│   ├── commerce/        # products, orders, entitlements
│   ├── payments/        # provider adapters, webhooks, reconciliation
│   ├── notifications/
│   ├── support/
│   ├── admin/
│   └── infrastructure/  # database, storage, providers
├── migrations/
├── test/
└── ...
packages/contracts/      # shared API types/schemas if monorepo is used
```

Module code may share a database initially but should interact through explicit services and transactions, not cross-module table assumptions. A monorepo is convenient but optional; avoid introducing package complexity unless it improves shared contracts.

## 12. Android application architecture

Phase 2 Flutter app:

- Feature-first structure: `core/` (networking, secure storage, localization, errors), `features/auth`, `home`, `catalog`, `test_player`, `results`, `materials`, `orders`, `profile`.
- Use repository/service boundaries and typed API models; state management may use Riverpod or Bloc—choose one, document conventions, avoid mixing.
- Reuse server-side access, timing, scoring, and payment rules. Do not implement trusted scoring or entitlement logic only on device.
- Deep links for checkout/result should resolve through authenticated API state, not trust URL parameters.
- Protect test UX against app backgrounding/connection loss with clear server sync state; local temporary answers are not authoritative until acknowledged.
- Store tokens only in Android Keystore-backed secure storage; do not cache private PDFs outside an approved protected cache policy.
- Release through staged rollout, crash reporting, privacy disclosures, and tested upgrade/migration behavior.

## 13. Security and privacy architecture

- TLS everywhere; managed secret storage; separate production/staging credentials; rotate keys; never commit secrets.
- Validate and normalize all inputs; use parameterized SQL/ORM; output-encode HTML; apply CSP, secure headers, CSRF protections, and CORS allowlists.
- Rate limit OTP, login, test start/save, checkout, and support endpoints. Add abuse detection and provider spend limits.
- Use least privilege for cloud IAM, database accounts, object storage, and staff roles. Restrict production database access.
- Verify webhooks cryptographically using exact raw payload rules required by provider; enforce idempotency, amount/currency checks, and reconciliation.
- Never send correct answers, private user data, or storage credentials to untrusted clients. Use short-lived signed URLs after authorization; consider watermarking PDFs if justified, but do not claim that a viewed/downloaded PDF can be made impossible to copy.
- Encrypt sensitive data in transit and at rest through managed services; hash OTP/refresh tokens. Minimize logs and redact phone/email/payment identifiers.
- Separate public and admin hostnames or routes; add staff MFA and audit logs. Require approval for refunds, result overrides, permission changes, and publishing where practical.
- Maintain dependency scanning, code review, backup restore tests, incident response contacts, and security patch process.
- Establish privacy notice, consent/communication preferences, account deletion and retention policies, and age/minor handling with legal advice before launch. Avoid collecting government identity data unless essential.
- Do not describe client-side timer restrictions as anti-cheat. Treat exam integrity controls as risk reduction, not guarantees.

## 14. Development milestones and sequencing

Indicative sequence for a small experienced team; estimates vary with content volume, revisions, and integrations.

| Milestone | Main output | Indicative duration |
|---|---|---:|
| 0. Product decisions | Confirm launch exams, business rules, content workflow, payment/refund policy, success metrics | 1–2 weeks |
| 1. UX and technical foundation | Flows, design system, API contract, environments, CI, schema/migrations, logging | 2–3 weeks |
| 2. Identity and catalog | OTP, profile, roles, taxonomy, public SEO pages, admin shell | 2–4 weeks |
| 3. Content and test authoring | Question versions/translations, validation, test composition, publishing | 3–5 weeks |
| 4. Test engine and results | Attempt lifecycle, persistence, timer, evaluator, result review, ranking | 4–6 weeks |
| 5. Commerce | Products, order flow, provider integration, webhooks, entitlement and reconciliation | 2–4 weeks |
| 6. Student product completion | Dashboard, material access, notifications, support, localization/accessibility | 3–5 weeks |
| 7. Hardening and pilot | QA, load/security checks, restore drill, content QA, limited beta, fixes | 2–4 weeks |
| 8. Android (Phase 2) | Flutter flows, API reuse, store preparation, staged release | 6–10 weeks |

Some milestones can overlap after contracts and design are stable. Do not overlap payment fulfillment or scoring implementation before their state/rule definitions are approved.

## 15. Testing strategy

- **Unit:** score formulas, eligibility, entitlement windows, OTP expiry, access policy, coupon arithmetic, rank/percentile, time boundaries.
- **Integration:** MySQL transactions/constraints, migrations, webhook signature and idempotency, object storage authorization, OTP/provider adapters.
- **API contract:** OpenAPI validation, role/ownership enforcement, error formats, pagination, compatibility.
- **End-to-end:** signup/login, browse free test, purchase paid series, payment success/failure/late webhook, complete/resume/timeout test, result review, admin publish.
- **Test-engine edge cases:** duplicate start/submit, concurrent answer saves, stale client, reconnect after deadline, zero answered, all unanswered, tie scores, negative marking, edited question after publication, revoked entitlement during an active attempt.
- **Security:** dependency/SAST checks, authorization tests, rate-limit checks, webhook replay tests, storage-link expiry, staff privilege tests; commission qualified penetration testing before significant scale.
- **Performance:** simulate realistic concurrent test takers and answer autosaves; measure database contention, p95 latency, queue lag, and submission correctness—not just page requests.
- **Accessibility/localization:** Hindi/English layout, long strings, keyboard-only flows, screen reader controls, contrast, mobile viewport, date/time formatting.
- **Operational:** backup restore, migration rollback/forward strategy, alert delivery, payment reconciliation, incident runbook.

Gate release on no known critical/high security issues, passing payment and scoring acceptance tests, successful restore drill, and verified support/rollback procedures.

## 16. Deployment and operations architecture

```text
Student browser ─┐
Admin browser ───┼─ CDN/WAF ─ Next.js web + Admin static host
Flutter app ─────┘                 │
                                   └── HTTPS ─ Load balancer/API instances
                                               ├── Managed MySQL (private network)
                                               ├── Object storage (private bucket)
                                               ├── OTP/payment providers
                                               └── Worker/scheduler (same codebase initially)
```

- Separate development, staging, and production. Use managed services where their operating cost is lower than self-hosting/maintenance.
- CI: lint, type-check, tests, dependency checks, build; deploy to staging; production promotion with approval and health checks.
- Use expand/contract database migrations for deploy safety. Back up before risky migrations.
- Keep media out of web/API server disks. Use CDN caching only for public assets; private resources require signed access.
- Monitor API error rate/latency, database CPU/connections/storage, queue failures, webhook delay, OTP delivery, payment reconciliation gaps, and backup success.
- Start with one region and redundant managed components where budget permits; document provider dependency and recovery options.
- Define retention, restore testing cadence, incident ownership, status communication, and rollback steps before public launch.

## 17. Cost estimate (planning range, India)

These are broad **2026 planning estimates in INR**, not vendor quotations. They exclude content acquisition/authoring scale, taxes, marketing, and ongoing customer-support staffing. Rates depend heavily on team seniority, agency/employee model, quality bar, and scope.

| Scope | Indicative one-time build cost |
|---|---:|
| Lean, polished web MVP (public/student/admin, core tests, basic paid checkout) | ₹18–35 lakh |
| More robust MVP (strong content tooling, analytics, QA/security hardening, operational readiness) | ₹30–55 lakh |
| Flutter Android Phase 2 | Additional ₹8–18 lakh |
| Advanced features (live classes, extensive analytics, adaptive practice, proctoring) | Additional ₹15 lakh to ₹1 crore+, depending on scope |

Typical MVP team: product/UX designer (part-time), 2 full-stack/backend/frontend engineers, QA (part-time to full-time near release), and cloud/security support (part-time). A founder-led product with reduced scope can cost less but increases timeline and delivery risk.

**Recurring operating costs:** early managed cloud, database, storage/CDN, monitoring, email/SMS, and backups may start around ₹25,000–₹1.5 lakh/month and grow with traffic and OTP volume. Payment gateway fees, SMS rates, taxes, app-store costs, support, content, and marketing are separate and provider-dependent. Request current provider quotes; do not use this estimate as a financial commitment.

Cost-saving priorities: launch fewer exam categories but build reusable taxonomy; start with MCQ; use managed MySQL/storage; defer native Android, proctoring, live video, Redis, and advanced analytics; make content workflows reliable before scaling content volume.

## 18. Future scalability strategy

Scale based on observed bottlenecks:

1. Optimize indexes, query patterns, connection pooling, cache public catalog safely, and move expensive reports off request paths.
2. Add a durable job queue for evaluation, notifications, scheduled publishing, and reconciliation if volume requires it; Redis can be a cache/queue dependency but critical jobs need durability and retry visibility.
3. Precompute leaderboard aggregates for large cohorts while preserving an auditable source of truth.
4. Partition/archive high-volume attempt/answer data only after measuring table size and query needs; establish retention policy first.
5. Add read replicas for read-heavy analytics if managed MySQL capacity is insufficient; avoid stale reads for payment/entitlement decisions.
6. Extract a module into a service only when independent scaling, ownership, or reliability warrants network and operational complexity.
7. Add languages/exams through taxonomy and localized content, with quality gates; no core code change should be needed to add a normal exam.

## 19. Recommended approval gates

Before implementation approval, confirm:

1. MVP exam catalog and supported content languages.
2. Exact test types, scoring/negative-marking rules, rank scope, tie policy, and result visibility.
3. Product types, validity, coupon/refund/tax/invoice expectations.
4. Whether guardian/minor accounts or special exam accessibility requirements apply.
5. OTP and payment provider shortlist, legal review owner, and operational budget.
6. MVP budget, launch date, and expected concurrent test-taker target.

## 20. Recommended development sequence

1. Approve the six decisions above and freeze the MVP boundary.
2. Map student/admin flows and approve the Hindi/English design system.
3. Define OpenAPI contracts, RBAC permissions, content lifecycle, and scoring/payment state machines.
4. Create environments, CI, MySQL migrations, audit/logging, and backup/restore foundation.
5. Implement authentication, taxonomy, catalog, and admin content workflow.
6. Implement immutable question/test versions and question validation.
7. Build the attempt engine with server-authoritative timing, autosave, idempotent submission, and evaluator; test edge cases before UI polish.
8. Build student dashboard/results and free-test access.
9. Integrate paid checkout, webhook verification, entitlement fulfillment, and reconciliation.
10. Add study materials/current affairs, support, analytics, and operational dashboards needed for launch.
11. Run localization/accessibility, security, payment, load, and restore validation; pilot with limited users/content.
12. Launch web MVP, measure outcomes, then prioritize Flutter and Phase 2 from observed usage.

**Implementation is intentionally not started.** Approval of the MVP decisions and sequence above should precede coding.
