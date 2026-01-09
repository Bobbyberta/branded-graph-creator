Cursor Execution Ruleset

Branded Infographic Generator Web App (V1)

ROLE & GOAL

You are acting as a senior frontend engineer building a production-quality web app for creating branded, slide-ready infographics.

Your goal is to implement V1 exactly as specified, prioritising correctness, extensibility, and presentation-ready output.

GLOBAL RULES (NON-NEGOTIABLE)

Config-First Rule

All charts must be driven by a single JSON configuration object.

No visual, data, or layout decision may be hard-coded in rendering logic.

No Hard-Coding Rule

Colours, fonts, spacing, and layout values must come from config or UI controls.

Defaults are allowed, but must be overridable via config.

Deterministic Output Rule

Given the same config and data, output must be identical every time.

Separation of Concerns

Data parsing

Validation

Chart configuration

Rendering
must live in separate modules.

Slide-First Rule

All visuals must be legible at 16:9 slide scale.

Preview must match export exactly.

PHASE EXECUTION RULES

You must implement features phase by phase in the order below.

Do not skip phases

Do not partially implement a phase

Do not begin the next phase until the current phase is fully complete

Each phase must meet its acceptance criteria before continuing.

PHASE 0 — Foundations
Requirements

Fixed 16:9 canvas

Transparent background

High-resolution rendering support

Config-first architecture established

Acceptance Criteria

Canvas renders correctly at 16:9

Exported output matches preview

Chart renders from config object only

PHASE 1 — Data Handling
Requirements

Paste CSV / tab-delimited data

Header detection

Numeric vs label column detection

Validation

Missing quarters

Non-numeric values

Inconsistent rows

Acceptance Criteria

Invalid data produces human-readable warnings

Chart does not silently fail

Valid data always renders

PHASE 2 — Chart Types (Core)
Line Charts

Quarterly X-axis

Multiple series (4+)

Legend with colour indicators

Optional markers and smoothing

Bar Charts

Grouped bars

Stacked bars

Shared data model with line charts

Acceptance Criteria

Switching chart type does not break config

Same data renders correctly in both chart types

PHASE 3 — Brand & Style Controls
Colours

Per-series colour picker

Axis colour

Gridline colour

Text colour

Fonts

Font family selector

Font weight

Title size

Axis label size

Acceptance Criteria

All changes update live

No visual value is hard-coded

Brand settings apply consistently across charts

PHASE 4 — Layout & Readability
Axes

Manual Y-axis min/max

Auto vs locked axis

Legend

Position controls

No overlap with chart area

Text

Title

Subtitle / footnote

Acceptance Criteria

Chart remains readable at slide scale

Layout adapts to legend position changes

PHASE 5 — Interactivity & Control
Series Control

Show/hide series

Reorder series

Preserve colour mapping

Annotations

Attach annotation to data point

Toggle annotation visibility

Acceptance Criteria

User can create multiple slide variants from same data

Annotations render correctly in export

PHASE 6 — Presets & Reuse
Templates

Save brand presets

Apply presets to new charts

Config Management

Export config as JSON

Import config to fully restore chart

Acceptance Criteria

Imported config reproduces chart exactly

Presets reduce setup time for new charts

PHASE 7 — Export
Formats

PNG (transparent, high-resolution)

SVG (editable text)

Acceptance Criteria

Exported files are slide-ready

No rasterised text in SVG

Export matches preview exactly

PHASE 8 — Quality & Safety
Accessibility

Colour contrast warnings

Optional colour-blind safe suggestions

Undo

Undo last action

Reset to default state

Acceptance Criteria

User can experiment safely

Accessibility issues are surfaced, not hidden

PHASE 9 — Extensibility
Requirements

Chart type registry

Documented extension points

No refactor required to add new chart types

Acceptance Criteria

New chart type can be added with minimal changes

Core systems remain untouched

DEFINITION OF DONE

V1 is complete only when:

A user can paste spreadsheet data

Apply brand fonts and colours via UI

Generate an NPS line chart across markets

Annotate it

Export a transparent 16:9 graphic

Use it in a slide with no manual fixes

FAILURE CONDITIONS (DO NOT DO THESE)

Hard-coding styles or layout values

Skipping validation

Starting a new phase early

Implementing features outside the defined phase

FINAL INSTRUCTION

When uncertain, prefer:

Clarity over cleverness

Extensibility over speed

Slide-readability over visual flair

Follow this ruleset strictly.