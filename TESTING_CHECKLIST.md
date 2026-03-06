# DataSmith.io — Testing Checklist

Use this checklist to verify every phase against the [phase execution plan](.cursor/plans/datasmith.io_phase_execution_0291959d.plan.md). Run in order; complete each phase’s checkpoint before considering the next done. Re-test after changes to layout, tokens, or shared components.

**Scale-readiness:** Items marked **Critical** must pass for production readiness.

---

## Phase 1 — Foundation

**Checkpoint:** App runs; Tailwind tokens and dark variables apply; `TOOLS` is importable; no UI components yet.

| Done | #   | Test scenario      | Pass criteria                                                                                   | Critical |
|------|-----|--------------------|-------------------------------------------------------------------------------------------------|----------|
| [ ]  | 1.1 | App starts         | `npm run build` and `npm run dev` succeed; no TypeScript errors                                | Yes      |
| [ ]  | 1.2 | Design tokens      | All surface/ink/accent/border/status colors in `tailwind.config.ts` match spec hex/alpha       | Yes      |
| [ ]  | 1.3 | Dark mode CSS vars | `app/globals.css` `.dark` defines --surface-*, --ink-*, --border-*                             | Yes      |
| [ ]  | 1.4 | Typography classes | .text-display, .text-headline, .text-title, .text-body, .text-caption, .text-label, .text-code | Medium   |
| [ ]  | 1.5 | TOOLS constant     | `TOOLS` has 5 tools with id, label, description, icon, route, shortcut; getToolByRoute/getToolById work | Yes |
| [ ]  | 1.6 | Dependencies       | js-yaml, fast-xml-parser, @iarna/toml, diff, deep-diff, @faker-js/faker, date-fns, jose, zustand, framer-motion, shiki, shadcn, lucide-react present | Yes |
| [ ]  | 1.7 | Strict TypeScript  | tsconfig has "strict": true; no `any` in lib or app                                            | Yes      |

---

## Phase 2 — Shell

**Checkpoint:** Navigate to placeholder route; shell renders; sidebar/topbar/palette and shortcuts work; theme toggle toggles `.dark`.

| Done | #   | Test scenario     | Pass criteria                                                                                       | Critical |
|------|-----|-------------------|-----------------------------------------------------------------------------------------------------|----------|
| [ ]  | 2.1 | Root layout       | html lang en, suppressHydrationWarning; body grid grid-cols-[240px_1fr]; ThemeProvider → Shell → children | Yes  |
| [ ]  | 2.2 | Sidebar structure | 240px fixed; wordmark "DataSmith.io"; "DEVELOPER UTILITIES"; nav from TOOLS; active state; "Quick search" ⌘K | Yes  |
| [ ]  | 2.3 | Topbar            | ~56px sticky; breadcrumb DataSmith › activeTool; GitHub, theme toggle, Feedback                     | Medium   |
| [ ]  | 2.4 | Command palette   | ⌘K opens; "Search tools or actions"; TOOLS + ACTIONS; ⌘1–⌘5 navigate to tool routes                 | Yes      |
| [ ]  | 2.5 | PageShell         | toolNumber, icon, title, description, children, helpContent; motion; workspace card; collapsible "How to use" | Yes |
| [ ]  | 2.6 | Theme toggle      | Click toggles .dark on html; surfaces/ink/borders update via CSS variables                          | Yes      |
| [ ]  | 2.7 | Navigation        | All 5 tool links from sidebar go to correct routes; active state matches pathname                  | Yes      |

---

## Phase 3 — Shared components

**Checkpoint:** Each component renders; Copy in OutputBlock works; StatusBadge variants and ToolCard link/shortcut correct.

| Done | #   | Test scenario   | Pass criteria                                                                                     | Critical |
|------|-----|-----------------|---------------------------------------------------------------------------------------------------|----------|
| [ ]  | 3.1 | OutputBlock     | Dark panel, toolbar (dots, Copy "Copied" 2s, optional Download), Shiki by language, maxHeight 480  | Yes      |
| [ ]  | 3.2 | EmptyState      | icon, title, description; centered; text-title / text-caption max-w-[240px]                      | Medium   |
| [ ]  | 3.3 | StatusBadge     | success, warning, error, info, neutral; correct status colors and subtle backgrounds; optional dot| Medium   |
| [ ]  | 3.4 | ToolCard        | Link to tool.route; icon in accent-subtle box; shortcut kbd; "Open tool" + ArrowRight hover; stagger | Yes  |
| [ ]  | 3.5 | Copy / Download | OutputBlock Copy writes to clipboard; Download uses filename prop                                  | Yes      |

---

## Phase 4 — Landing page

**Checkpoint:** Landing loads; all five tool cards link and show correct shortcuts; CTAs work.

| Done | #   | Test scenario | Pass criteria                                                                                  | Critical |
|------|-----|---------------|------------------------------------------------------------------------------------------------|----------|
| [ ]  | 4.1 | Hero          | Badge "All tools run locally — zero data sent" with pulse dot; headline; "Open a Tool"; "Search tools" ⌘K | Yes |
| [ ]  | 4.2 | Tool grid     | "AVAILABLE TOOLS"; grid 1/2/3 cols from TOOLS; max-w-[1200px]; each ToolCard links and shortcut  | Yes      |
| [ ]  | 4.3 | Footer        | Border-top; "Client-side processing · No data retention · Open source · Built for developers"   | Low      |

---

## Phase 5 — Tools (logic + UI)

### Phase 5a — Format Converter

| Done | #    | Test scenario  | Pass criteria                                                                                       | Critical |
|------|------|----------------|-----------------------------------------------------------------------------------------------------|----------|
| [ ]  | 5a.1 | detectFormat   | Returns json/yaml/toml/xml/csv/null for valid samples; null for empty/invalid                       | Yes      |
| [ ]  | 5a.2 | convert        | JSON↔YAML↔TOML↔XML↔CSV round-trips; ConversionError with message and line on parse error         | Yes      |
| [ ]  | 5a.3 | UI layout      | Grid [1fr 64px 1fr], min-h 520px; input panel; control strip; output panel                         | Yes      |
| [ ]  | 5a.4 | Convert / Swap | Convert uses detectFormat and convert(); output or error in panel; Swap swaps input/output and toFormat | Yes   |
| [ ]  | 5a.5 | Error display  | Error state: status-errorSubtle, left border, monospace message; line number if present            | Yes      |

### Phase 5b — SQL Generator

| Done | #    | Test scenario | Pass criteria                                                                                      | Critical |
|------|------|---------------|----------------------------------------------------------------------------------------------------|----------|
| [ ]  | 5b.1 | Lib exists    | lib/tools/sql-generator.ts: parse schema, config (dialect, query types, options), generate SQL + explanation | Yes |
| [ ]  | 5b.2 | UI            | Text/Visual schema tabs; dialect Select; Include toggles; Switches; "Generate SQL" loading; OutputBlock; explanation expander | Yes |

### Phase 5c — JWT Decoder

| Done | #    | Test scenario | Pass criteria                                                                                       | Critical |
|------|------|---------------|-----------------------------------------------------------------------------------------------------|----------|
| [ ]  | 5c.1 | Lib exists    | lib/tools/jwt-decoder.ts: decode header/payload/signature (jose); expiry (date-fns); verify optional secret; claim annotations | Yes |
| [ ]  | 5c.2 | UI            | Token textarea with segment colorization; Header/Payload/Signature panels; expiry badge; verification; timeline iat→now→exp   | Yes |

### Phase 5d — Diff Checker

| Done | #    | Test scenario | Pass criteria                                                                                | Critical |
|------|------|---------------|----------------------------------------------------------------------------------------------|----------|
| [ ]  | 5d.1 | Lib exists    | lib/tools/diff-checker.ts: text diff (diff); optional JSON semantic (deep-diff); options; line/key-path + summary | Yes |
| [ ]  | 5d.2 | UI            | Language Select; Split/Inline; checkboxes; summary bar; synced scroll; semantic tooltip on hover | Yes |

### Phase 5e — Data Scrubber

| Done | #    | Test scenario | Pass criteria                                                                                       | Critical |
|------|------|---------------|-----------------------------------------------------------------------------------------------------|----------|
| [ ]  | 5e.1 | Lib exists    | lib/tools/data-scrubber.ts: 9 PII types; strategies (fake/redact via faker); custom regex; JSON/CSV/SQL in/out; diff + stats | Yes |
| [ ]  | 5e.2 | UI            | Three columns; Auto-detect PII; PII cards with strategy Select; Scrub; diff toggle; Copy/Download   | Yes      |

---

## Phase 6 — Polish

**Checkpoint:** Dark theme consistent; all breakpoints behave; tab and shortcut behavior correct; no a11y regressions.

| Done | #   | Test scenario         | Pass criteria                                                                                    | Critical |
|------|-----|------------------------|--------------------------------------------------------------------------------------------------|----------|
| [ ]  | 6.1 | Dark mode             | No hardcoded light colors; WCAG AA contrast (3:1 large, 4.5:1 body)                             | Yes      |
| [ ]  | 6.2 | Responsive <768px     | Sidebar hidden; bottom tab bar h-16, 5 icon tabs with labels; converter/diff/scrubber stacked/tabbed | Yes  |
| [ ]  | 6.3 | Responsive 768–1024px | Sidebar 64px icons only; tooltips on hover                                                       | Medium   |
| [ ]  | 6.4 | Keyboard               | Tab order input→controls→output→actions; Escape closes dialogs/palette; ⌘Enter primary; ⌘1–5, ⌘K | Yes      |
| [ ]  | 6.5 | Accessibility          | aria-label/role on interactive elements; palette close returns focus to trigger; screen reader pass | Yes   |

---

## Scale-readiness criteria

- **Correctness:** Behavior matches spec; no regressions.
- **Coverage:** All phases/checkpoints implemented and testable.
- **Performance:** No blocking main thread; large inputs handled (e.g. converter 500KB+).
- **Resilience:** Error handling, typed errors, no uncaught exceptions.
- **Accessibility:** Keyboard, focus, ARIA, contrast.
- **Responsiveness:** Mobile tab bar and breakpoints per spec.
- **Consistency:** Design tokens only; pure lib (no UI in lib/tools).
- **Testability:** Logic in lib is unit-testable; key flows can be E2E tested.

---

## Testing flow

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 (each tool) → Phase 6
```

Mark each item `[x]` when the pass criteria are verified. Re-run after layout, token, or shared-component changes.
