# RANKBOOK UI/UX Design System — Foundation and Homepage

**Brand:** RANKBOOK  
**Tagline:** Your Rank, Our Mission.  
**Scope of this first design pass:** shared design-system foundation and homepage concept only. The remaining requested screens are intentionally not designed until this foundation is approved.

## 1. Design principles

1. **Trust before hype:** present exam coverage, test features, pricing, and results clearly; avoid unsupported rank or success guarantees.
2. **Study first:** make the next useful action obvious, especially “Find your exam” and “Start a free test.”
3. **Mobile-first:** assume students often arrive and study on a phone, including on constrained networks.
4. **Language is a first-class choice:** make Hindi and English easy to find, preserve the choice, and avoid mixing languages unexpectedly.
5. **Calm density:** use hierarchy, whitespace, and grouping rather than decorative gradients, badges, or competing CTAs.
6. **Accessible by default:** keyboard, screen-reader, contrast, text zoom, and reduced-motion behavior are part of the component design.
7. **Independent brand:** use RANKBOOK identity consistently; do not imply endorsement or affiliation with exam authorities or other companies.

## 2. Visual identity

### Color tokens

| Token | Value | Use |
|---|---|---|
| `brand.navy.900` | `#102A43` | Primary brand, header/footer, strong headings |
| `brand.navy.800` | `#173B5E` | Hover/active primary surfaces, dark panels |
| `brand.navy.700` | `#24527A` | Links and secondary brand accents on light backgrounds |
| `brand.gold.500` | `#F2B544` | Brand accent, key highlights, decorative markers |
| `brand.gold.600` | `#D99A22` | Gold interactive accents on light backgrounds |
| `brand.gold.100` | `#FFF4D8` | Soft highlight background |
| `neutral.0` | `#FFFFFF` | Cards and page surfaces |
| `neutral.50` | `#F7F9FC` | Alternate page sections |
| `neutral.100` | `#EEF2F6` | Borders and subtle fills |
| `neutral.300` | `#CBD5E1` | Dividers and disabled borders |
| `neutral.600` | `#526174` | Secondary text |
| `neutral.900` | `#172B4D` | Main text |
| `status.success` | `#237A57` | Success and completed state |
| `status.warning` | `#9A5B00` | Warning and pending state |
| `status.danger` | `#B42318` | Errors and destructive actions |
| `status.info` | `#245EA8` | Informational messages |

**Contrast rules:** use white text on navy; use navy/neutral-900 text on gold; do not use gold as small text on white. Confirm every text/background pair against WCAG AA in implementation. Status is communicated with text/icon as well as color.

### Typography

- **Latin:** Inter, with a system sans-serif fallback.
- **Devanagari:** Noto Sans Devanagari, with a system fallback that supports Hindi.
- Load only required weights; use `font-display: swap`. Confirm Hindi glyph shaping and line-height on real Android devices.
- Use sentence case for headings and controls; avoid all-caps labels except short, conventional metadata.

| Style | Desktop | Mobile | Weight / line-height |
|---|---:|---:|---|
| Display | 48 px | 36 px | 700 / 1.12 |
| H1 | 40 px | 32 px | 700 / 1.2 |
| H2 | 32 px | 26 px | 650–700 / 1.25 |
| H3 | 24 px | 22 px | 600–700 / 1.3 |
| H4 | 20 px | 18 px | 600 / 1.35 |
| Body large | 18 px | 17 px | 400 / 1.6 |
| Body | 16 px | 16 px | 400 / 1.55 |
| Small | 14 px | 14 px | 400 / 1.45 |
| Caption | 12 px | 12 px | 500 / 1.4 |

Hindi text can wrap differently and often needs more vertical space. Components must grow naturally rather than rely on fixed text heights.

### Layout, spacing, shape, elevation

- Spacing scale: `4, 8, 12, 16, 24, 32, 48, 64, 80 px`; use tokens, not arbitrary one-off gaps.
- Content container: max width `1200 px`, with responsive side padding (`24 px` desktop, `20 px` tablet, `16 px` mobile).
- Reading width: `680–760 px` for long-form content.
- Grid: 12 columns desktop, 8 tablet, 4 mobile; use consistent gutters and collapse cards to one column on narrow screens.
- Radius: `8 px` controls, `12 px` cards, `16 px` large feature panels; pills only for compact metadata/status.
- Borders: 1 px neutral border for card separation. Shadows are subtle and reserved for elevated menus/dialogs; do not use shadows as the only separator.
- Motion: brief opacity/position transitions only when they clarify state; respect `prefers-reduced-motion`. No auto-playing carousels or essential animated content.

## 3. Reusable component rules

### Buttons

- **Primary:** navy fill, white label; one dominant primary action per region.
- **Accent CTA:** gold fill with navy label; reserve for a standout conversion action (e.g. homepage “Start a free test”), not every button.
- **Secondary:** white/light surface, navy text and border.
- **Tertiary:** text button/link with clear focus and hover state.
- **Destructive:** danger color, only for irreversible actions and with confirmation where appropriate.
- Minimum target size `44 × 44 px`; include hover, focus-visible, pressed, disabled, and loading states. Keep labels action-oriented and localized.

### Cards

- Use cards to group related options (exam, test series, feature), not as a default wrapper around every section.
- A card has one clear title, concise supporting text, optional metadata, and one obvious action. Make the whole card clickable only when it has a single destination; otherwise use explicit links/buttons.
- Standard card: white background, 1 px neutral border, 12 px radius, 20–24 px padding. Mobile cards use 16 px padding.
- Avoid decorative gradients, unnecessary icon badges, and several competing actions in one card.

### Forms and inputs

- Always show a persistent label; placeholder text is an example, not the label.
- Use clear inline help, validation, and error recovery. Associate errors with fields and announce them to assistive technology.
- Phone input includes country code and formatted value; OTP entry supports paste and accessible single-field entry.
- Checkbox/radio hit areas should include their label. Do not rely on color alone for selected/invalid states.
- Preserve entered data after recoverable errors and show progress for asynchronous actions.

### Navigation

- Desktop public header: RANKBOOK logo/wordmark, exam discovery, test series, study resources, pricing, language control, and account action.
- Mobile: compact brand header with language/account access; use a clear menu or bottom navigation only inside authenticated student areas. Keep the primary action reachable without obscuring content.
- Active location is indicated with text/shape, not color alone. Menus are keyboard-operable and close predictably.
- Use breadcrumbs on deep public exam/catalog pages. Do not use dashboard side navigation on the marketing homepage.

### Tables, data, and dashboard primitives

- Tables are for comparison/administration, not the default mobile layout. Provide visible column labels, sorting state, empty/loading/error states, and pagination.
- On mobile, transform records into labeled stacked rows/cards rather than forcing horizontal scrolling for routine tasks.
- Dashboard KPI cards need a descriptive label, value, and optional period/context; avoid unlabeled charts.
- Charts use text summaries, accessible labels, and a table or equivalent data view.

### Iconography and imagery

- Use one consistent outline icon family with a 20–24 px base size; icons support labels rather than replace them.
- Use authentic, relevant Indian student/study imagery sparingly and with appropriate usage rights. Prefer product UI illustrations or simple subject imagery over generic stock-photo hero collages.
- Keep icon stroke, corner style, and alignment consistent. Do not mix emoji with interface icons.

## 4. Responsive behavior

| Viewport | Layout approach |
|---|---|
| Mobile, `< 640 px` | One-column flow; compact header; stacked CTAs where needed; 16 px page gutters; large touch targets; cards become full width. |
| Tablet, `640–1023 px` | Two-column card grids where content allows; compact navigation; maintain readable line lengths and avoid squeezed sidebars. |
| Desktop, `≥ 1024 px` | Full navigation; content max-width; 2–3 column catalog grids; split hero layout; generous section spacing. |

Breakpoints are starting points, not device assumptions. Validate around boundaries and with browser zoom/text enlargement. No essential content may be hidden on smaller screens.

## 5. Homepage concept

### Homepage goal

Help a new visitor identify the relevant exam, understand what RANKBOOK offers, try a free test, and confidently explore paid preparation—without presenting every platform feature at once.

### Desktop wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ RANKBOOK       Exams  Test Series  Study Resources  Pricing   हिन्दी | Sign in│
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  YOUR RANK, OUR MISSION.                  [Focused study illustration /      │
│  Prepare with a plan.                     exam-prep visual, not a carousel]  │
│  Practice for your next exam with                                           │
│  structured tests and useful insights.                                      │
│  [Find your exam ▾                         ] [Explore free tests]             │
│  Clear coverage • Hindi + English • Practice at your pace                   │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│  Find your exam   [Search exams, e.g. SSC CGL, UPSC, BPSC          🔍]        │
│  Popular: UPSC  SSC  Banking  Railway  Defence  Teaching  State PCS          │
├──────────────────────────────────────────────────────────────────────────────┤
│  Start with your goal                                                       │
│  [Civil Services] [SSC & Railways] [Banking] [Defence] [Teaching & State]    │
├──────────────────────────────────────────────────────────────────────────────┤
│  Try a free test     [A short explanation]                [Browse free tests]│
│  Featured free test cards: exam · duration · question count · CTA             │
├──────────────────────────────────────────────────────────────────────────────┤
│  A better practice routine                                                  │
│  [Exam-aligned tests] [Understand your result] [Study in your language]      │
├──────────────────────────────────────────────────────────────────────────────┤
│  Popular test series                    [Browse all]                         │
│  [Series card] [Series card] [Series card]                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│  How RANKBOOK helps: Choose exam → Practice → Review → Improve               │
├──────────────────────────────────────────────────────────────────────────────┤
│  Frequently asked questions                                                  │
├──────────────────────────────────────────────────────────────────────────────┤
│  Footer: exams · resources · about · help · policies · language · contact     │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Mobile behavior

1. Header shows wordmark, language switch, and a compact menu/account control.
2. Hero stacks headline, short explanation, exam selector, and CTAs; show one visual below or beside the copy only if it does not push the primary action far down.
3. “Find your exam” search opens a full-width, accessible selector with popular exams and typed search.
4. Category and series cards become horizontally swipeable only when keyboard-accessible alternatives and visible next items exist; otherwise stack vertically.
5. Keep free-test CTA visible early in the page. Do not use a sticky banner that covers content or test controls.
6. Use concise summaries and expandable FAQs; do not hide critical pricing/access terms in accordions.

### Homepage content and interaction notes

- **Hero headline:** “Prepare with a plan for your next exam.” Keep the tagline as a brand statement, not a substitute for describing the product.
- **Primary action:** “Find your exam” opens a searchable category/exam selector. Selection routes to a relevant exam page.
- **Secondary action:** “Explore free tests” routes to the free test catalog. If the student is signed out, explain when sign-in is needed.
- **Exam category cards:** show familiar group labels and a few representative exams; never imply that the list is exhaustive if it is not.
- **Free test section:** mark tests as free explicitly and show duration/question count only when those details are accurate.
- **Paid series section:** show exam coverage, included test count, price/validity when known, and an unambiguous detail action. Do not use fake scarcity or countdowns.
- **Trust content:** explain content review, result methodology, language availability, and support. Add testimonials only when genuine and permissioned.
- **SEO:** use a semantic H1, descriptive category links, localized metadata, structured data only for eligible published content, and fast-loading optimized imagery.
- **Language:** UI language switch must be visible and preserve the chosen locale; exam content language should be distinguishable from interface language.

## 6. Accessibility and quality acceptance checks

- Text and interactive component contrast meets WCAG AA; gold is not used as low-contrast body text.
- All functionality works with keyboard; focus is visible and follows the visual order.
- Buttons, links, input fields, and icons have accessible names and meaningful state announcements.
- Page structure has one descriptive H1 and logical heading order; cards and controls use semantic HTML.
- Content reflows at 320 CSS px without loss of core functionality; text can be zoomed to 200%.
- Hindi fonts render correctly, including conjuncts and punctuation; no clipped labels in translated layouts.
- Images have useful alt text when informative and empty alt text when decorative.
- Loading, empty, error, and success states are designed, not left to browser defaults.
- Respect reduced-motion and avoid auto-advancing content.
- Check the homepage on a low-end Android device and constrained connection; defer nonessential imagery and scripts.

## 7. Approval boundary

This first design pass establishes the system and homepage direction only. After approval, apply these tokens and component rules consistently to the other requested public, student, test-taking, and admin screens. Material details such as exam catalog labels, pricing, language behavior, and home-page content are subject to product decisions in the RANKBOOK blueprint.
