# Data Tables, Multi-Tier Hierarchies & Operational Layout Craft

Distilled from Stripe Dashboard, Linear, Ramp, Brex, Rippling, Lattice, Personio, Deputy, Adyen, Carta, Datadog, and IBM Carbon.

## 1. Operational Page Architecture (Work-Queue-First)

Avoid the cliché 4-KPI-card wall. Structure enterprise and HR/operations workspaces in this priority order:

1. **Scoped Context Header (48–56px):** Module title (no redundant subtitle), active date/shift/entity switcher, global quick search (`Cmd/Ctrl+K`), and 1 primary CTA.
2. **Inline Summary Strip (≤ 68–76px, single horizontal band):** 4–5 crisp live metrics separated by `1px` vertical hairlines (not 4 chunky drop-shadowed cards). Each metric is clickable as a quick-filter pill (e.g., clicking `Late (14)` filters the attendance table immediately). No hardcoded decorative sparklines.
3. **Exception / Action Queue (when urgent anomalies exist):** Compact collapsible strip surfacing items requiring immediate human intervention (e.g., missed clock-out, face-match low-confidence flag, pending leave/OT approvals, offline biometric terminal) — modeled on Ramp, Brex, Vanta, Homebase.
4. **Primary Workspace (Master-Detail or Split Grid):**
   - **Desktop (`≥ 1280px`):** Primary table/schedule/timeline on the left (65–72% width) + optional live context rail or on-demand **420–560px Right Slide-Over Inspector Drawer** (`Esc` to close, preserves filter & scroll position).
   - **Compact / Mobile (`< 768px`):** Sticky search + horizontal scroll-snap filter chips → vertical summary cards (2–3 key attributes + 1 status indicator) → tap opens bottom sheet / full detail drawer.

## 2. High-Density Table Engineering Rules & Built-In Component Toolkit (`Operate` Mode ONLY)

> [!IMPORTANT]
> **Surface-Mode Boundary:** The power toolkit below (checkbox multi-select, Copy Column, Copy Row/All, Export CSV/JSON, Import Modal) is **STRICTLY for `Operate` / operational workspaces** (`data-surface-mode="operate"` — HR directories, ledgers, telemetry logs, admin consoles, workflow runs). **NEVER** bolt admin checkboxes, copy-column icons, or CSV import/export toolbars onto customer-facing **`Experience` / brand** price lists, service menus, or schedules—render those as calm, domain-authentic editorial ledgers!

### Component-Level Data Toolkit (Inherited by Every `Operate` `ui/DataTable`)
Every reusable table component MUST ship with built-in power tools so feature pages never reinvent them:
- **Multi-Select & Range Select:** Checkbox column + Select Page / Select All Filtered + `Shift+Click` range select → reveals floating contextual Bulk-Action Bar.
- **Granular Copy Toolkit (Zero Manual Text Highlighting):**
  - **Copy Cell (`ui/CopyableValue`):** One-click copy on IDs, codes, phones, emails, prices, SKUs with `Copy → Check` morph (`150ms`) + webview-safe clipboard fallback.
  - **Copy Row / Selected Rows:** Action to copy 1 row or selected rows as **TSV (paste straight into Excel/Sheets)** or **JSON**.
  - **Copy Column:** Subtle copy trigger on `<th>` header copying all filtered/visible values in that column (newline-delimited) with toast/inline confirmation.
  - **Copy All:** Toolbar action copying the entire filtered dataset (TSV or JSON).
- **Export & Import Built-In:**
  - **Export:** CSV (UTF-8 BOM for Vietnamese Excel) & JSON for Selected or All Filtered rows.
  - **Import (`TableImportModal`):** Upload `.csv`/`.json` OR paste rows directly from Excel/Sheets → live parsed preview table with row-level validation → commit into dataset with Undo toast.
- **Smooth Motion Inside Tables:** Collapsible group sections and expandable row details use `ui/Collapsible` (`grid-template-rows: 0fr→1fr` + opacity) and custom animated `ui/Combobox` for page-size/filters—never 0ms instant snapping or raw `<select>` webview glitches.

### Column Budget, Desktop `1440px` Fit & Compound Cells
- **Default visible columns: 5 to 7 max**, engineered so all default visible columns AND the table toolbar fit cleanly inside the primary column width at `1440×900` (e.g., `~916px` inside an `8:4` split) on **one horizontal toolbar row** without pushing `Trạng thái` or row actions offscreen into horizontal scroll. Give filter/density `Combobox` triggers enough width for full Vietnamese labels (`Mọi trạng thái`, `12 tháng`, `Mật độ thoáng`) without `"..."` truncation.
- Consolidate tightly coupled fields into structured multi-line cells:
  - *Identity Cell (Sticky Left):* Avatar/initials (32px) + **Full Name** (`font-medium`) + secondary line `EMP-0142 · Engineering` (`text-xs`, monospace ID, `≥ 4.5:1` contrast).
  - *Time / Punch Cell:* `08:02 → 17:34` (`tabular-nums`, monospace or tabular sans) + muted subline `Face ID · Gate A` (verification method + location).
  - *Hours / Delta Cell (Right-Aligned):* `8h 32m` (`tabular-nums text-right`) + subtle `+32m OT` or `-12m` only when non-zero.
- Provide a real **Columns visibility toggle** and **Density toggle** (`Compact 40px` / `Comfortable 52px`) for power users (Adyen, Personio, Salesforce Lightning).

### Anchors, Alignment & Selection
- **Sticky Header:** `position: sticky; top: 0; z-index: 20` with opaque surface fill + `1px` bottom hairline.
- **Sticky Primary Column:** `position: sticky; left: 0; z-index: 10` with opaque background + right shadow gradient when scrolled horizontally.
- **Alignment:** Text & categories = left; Numbers, hours, currency, percentages, durations = right (`tabular-nums`); Actions = right-pinned, revealed cleanly without shifting cell width.
- **Bulk Selection:** Selecting ≥ 1 row elevates a **floating bottom/inline contextual bulk-action bar** (`3 selected · Approve · Export · Reassign Shift · Clear`) rather than cluttering every row with 5 buttons (Factorial, Deel, Linear).

### Status Discipline (Zero Badge Soup)
- **Rule of 1:** Maximum **one** colored semantic status indicator per row (prefer subtle `6px` dot + crisp label or soft tinted pill with `≥ 4.5:1` text contrast).
- **Non-Status Metadata:** Departments, shift types, biometric methods, and locations use neutral ink, `1px` monochrome tags, or subtle monospace codes—never rainbow pills.

## 3. Multi-Tier Employee & Role Hierarchy Patterns

When representing organizations with distinct hierarchy tiers (e.g., Executive/C-Level → Director/VP → Department Manager → Team Lead → Senior/Specialist → Staff → Intern/Probation):

1. **Visual Tier Differentiation Without Rainbow Chaos:**
   - Use an **ordered neutral-to-anchored tier grammar**: subtle structural rank code (`L6 · C-Level`, `L5 · Director`, `L4 · Manager`, `L3 · Lead`, `L2 · Staff`, `L1 · Intern`) in tabular monospace + subtle typographic/left-accent weight rather than 6 clashing neon badges.
   - Support **3 instant view modes** over the exact same dataset (Notion / Lattice / Personio pattern):
     - **Flat Directory Table** (filterable by tier, department, status, shift)
     - **Grouped-by-Tier / Department Accordion** (collapsible sticky group headers showing headcount + present/late ratio per tier, e.g., `Managers (12) · 11 Present · 1 Late`)
     - **Reporting Tree / Org Hierarchy Mode** (indented tree rows with vertical connector hairlines, expand/collapse direct reports count, and manager-chain breadcrumb in the side inspector)
2. **Inspector Drawer Structure (440–540px):**
   - Header: Employee identity, tier rank, reporting manager link (clickable to jump), current live shift status.
   - Segmented Tabs inside drawer: `Attendance Log` · `Biometric & Devices` · `Schedule & Leave` · `Hierarchy & Permissions`.
   - Footer: Pinned safe-area action bar (`Approve Exception`, `Adjust Punch`, `Export Timesheet`) — never hidden below fold.

## 4. Data Visualization Rules (Anti-Chart-Junk)

- **Prefer horizontal progress/segmented bars and shift-timeline strips** over pie/donut charts for attendance breakdowns, shift coverage, and department presence (Carta, Deputy, Structured).
- **Attendance Timeline Bar (Gantt-like daily strip):** Render each employee's workday as a compact horizontal `06:00–22:00` bar showing scheduled window (muted track), actual worked interval (solid neutral/teal fill), late arrival gap (amber segment), and overtime extension (distinct accent hatch) — lets HR spot anomalies 5× faster than reading 4 timestamps.
- **Zero Fake Data & Canvas Edge Clearance:** Every KPI delta, chart point, and attendance count MUST compute dynamically from the active dataset and filters. On interactive `<canvas>` charts, reserve `padRight >= 28px` (or right-align the final x-axis tick) so rightmost date/value labels (`12/26`) never clip against the canvas edge on desktop or mobile.
