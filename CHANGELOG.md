# Changelog

All notable changes to Orchid Charts are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

### Fixed

- Mount the demo homepage after its stylesheets load instead of waiting for window `load`, so slow third-party scripts cannot delay chart rendering.

### Changed

- Showcase measured render and update times against Chart.js, ECharts, and ApexCharts on the demo homepage.
- Place the homepage performance comparison after the interactive demo and before the closing note.

## 0.0.16 - 2026-12-29

### Added

- Add `from(parent, config)` to all twelve chart definitions so charts can be rendered from plain configuration objects instead of long fluent chains. Optional `null` and `undefined` fields are ignored while unsupported keys are still rejected, and `update(data)` applies the same cleanup and validation.
- Add family-specific declarative configuration types, nullable input types for datasets and annotations, and comprehensive configuration documentation.

### Changed

- Raise the single-chart gzip budget from 25 kB to 26.5 kB to account for declarative configuration validation.

## 0.0.15 - 2026-12-29

### Security

- Audit all production and development dependencies at every severity in local checks and CI.

### Changed

- Replace the incompatible Recess ordering configuration with Clean Order 10 and Stylelint Order 9; CSS declarations keep their grouped order.
- Update ESLint Import X, ESLint JSDoc, Globals, and Vite within their compatible ranges, remove the unused Sass dependency since the library and demo use plain CSS, enforce strict peer dependency resolution, and wait seven days before resolving newly published packages during installs.
- Use TypeScript 6.0.3 across the lint toolchain because current `@typescript-eslint` and SonarJS packages require TypeScript below 6.1, and their TypeScript integrations are not compatible with TypeScript 7 yet.

## 0.0.14 - 2026-11-09

### Fixed

- Restore clean dependency installation by using TypeScript 6.0.3, compatible with the ESLint plugins, and removing obsolete TypeScript peer overrides.
- Keep Stylelint 17 and its standard configuration compatible with the existing CSS ordering configuration.
- Adapt boolean names and the distribution smoke test to ESLint Unicorn 79 without changing the public API or chart behavior.

### Changed

- Update development dependencies, including Vitest 5.1, Playwright 1.65, and ESLint Unicorn 79.

## 0.0.13 - 2026-10-22

### Fixed

- Measure axes, category labels, annotations, radial labels, timesheet labels,
  heatmap legends, direct totals, and chart titles with their rendered SVG font metrics. Respect consumer CSS
  font size, family, weight, letter spacing, and line height when reserving space,
  sampling ticks, wrapping, and truncating text. Recalculate metrics on each render.
- Restore marker labels inside the plot beside their reference line. Preserve
  the original plot size and use the primary text color for readable contrast
  without a default outline or a separate label container.

### Changed

- Reduce the per-chart bundle budget from 26 to 25 kB gzip after removing external
  marker layout. The budget includes shared CSS-aware typography for chart text.

## 0.0.12 - 2026-10-22

### Fixed

- Reserve measured space for marker endpoint labels before calculating the plot.
  Keep labels outside data and axis gutters, pack nearby labels without overlap,
  and connect displaced labels to their reference lines. Respect host CSS fonts,
  retain complete accessible text for shortened labels, and grow intrinsic chart
  size with the legend when crowded labels need more room.
- Render marker and region labels as regular text without an outline by default.
  Keep `--orchid-charts-annotation-halo` available for opt-in outlines and preserve
  high-contrast and forced-colors support.

### Changed

- Raise the single-chart bundle budget to 26 kB gzip for measured marker layout,
  collision packing, and contextual axis clearance. The largest chart import
  measures about 25.5 kB gzip with CSS.

## 0.0.11 - 2026-10-21

### Fixed

- Measure legend labels with their rendered SVG text metrics so host CSS fonts
  do not cause overlapping labels. Reserve taller rows when larger fonts need
  more vertical space.

### Changed

- Raise the single-chart bundle budget to 24 kB gzip to include CSS-aware legend
  measurement and hidden-container handling.

## 0.0.10 - 2026-10-05

### Fixed

- Adapt tooltip builder option handling to ESLint Unicorn 76 while preserving callback and visibility behavior.

### Changed

- Update fourteen development dependencies, including Vitest 5.0.3, ESLint 10.11.0, ESLint Unicorn 76, and Vite 8.3.2.

### Security

- Update development-only `brace-expansion` to 5.0.12 and `fast-uri` to 3.1.8.
- The development toolchain still includes the unpatched `braces` advisory GHSA-vfj7-8cjw-p6xm through Stylelint. The published package has no runtime dependencies, and its production dependency audit is clean.

## 0.0.9 - 2026-09-22

### Fixed

- Enable duplicate-import checking with a valid ESLint severity.
- Adapt source, demo, and test helpers to ESLint Unicorn 75 rules while preserving chart behavior.

### Changed

- Update eight development dependencies, including Vitest 5.0.1, ESLint Unicorn 75, Prettier 3.9.8, and Sass 1.104.1.

## 0.0.8 - 2026-09-16

### Security

- Update the development-only `js-yaml` dependency to 4.3.2 to address
  GHSA-2883-xcg3-v3hh. The published package still has no runtime dependencies.

### Fixed

- Reuse tooltip content while the pointer stays within the same category instead
  of rebuilding its DOM on every mouse movement. Avoid redundant inline-style
  writes while preserving positioning and updates when inspected data changes.

### Added

- Configure category and point hover independently of focus and selection with
  `--orchid-charts-hover-fill` and `--orchid-charts-hover-blend-mode`, including
  touch inspection and preservation of the blend mode in SVG exports.

## 0.0.7 - 2026-09-07

### Fixed

- Avoid argument-count overflow in Cartesian scale, bar-domain, stack, and
  horizontal-label calculations. Measure only viable category-axis label
  candidates while preserving the selected labels and complete series geometry.
- Wait for page styles before mounting demo charts so slow CSS loads in iPhone
  browsers do not leave the gallery empty until reload.
- Explain stylesheet readiness in the public guides and suggest checking theme
  loading when a supplied CSS color variable cannot be resolved.

### Added

- Document aggregation and selected-range recipes for large data with the
  existing public API.
- Add on-demand 100,000-value Line and Bar examples to QA lab, with a readable
  trend, broad waves, peaks, and dips; render every supplied value and report
  construction time with retry support.

### Changed

- Allow up to 23.5 kB gzip for a single chart import with CSS, keeping the
  existing runtime performance budgets.

## 0.0.6 - 2026-09-07

### Fixed

- Restore browser test compatibility with Vitest 5, including sequential visual
  suites, color-scheme cleanup, and uploaded browser diagnostics.
- Wait for responsive chart layout before capturing full-page screenshots so
  the final mobile chart cards are included.

### Changed

- Update development dependencies, including Vitest 5 and ESLint Unicorn 74.
- Update the GitHub Pages configuration, artifact upload, and deployment actions.
- Refresh reviewed laboratory screenshots at native CSS-pixel dimensions.

## 0.0.5 - 2026-09-07

### Fixed

- Keep mixed chart X coordinates aligned, inspect independent points accurately,
  and preserve all UTC heatmap days from Unix-second keys.
- Preserve keyboard focus across data updates and resize, retain accessible
  values without tooltips, and clear dense selection ARIA on dismissal.
- Align point and selection declarations with generated labels; declare the
  stylesheet subpath for TypeScript consumers of the npm archive.
- Restore chart content after Turbo morphs in the documented Stimulus recipe.
- Bound long-label layout work, reuse built-in date and duration formatters,
  and reject unrepresentable numeric ranges before replacing a chart.

### Changed

- Add a live chart constructor to the demo with editable numeric values and
  framework examples; focus the README and demo on the product's own benefits.
- Verify native touch scrolling, the browser accessibility tree, real Turbo
  morphs, and TypeScript consumers of the packed JavaScript and CSS exports.
- Document the public compatibility contract, empty-response handling, and the
  active private vulnerability reporting channel.
- Split fast test feedback from visual, site, input and performance projects while
  retaining the complete coverage and release gates. Simplified test scenarios,
  added ESLint readability checks and isolated timing benchmarks in CI.

## 0.0.4 - 2026-09-06

### Fixed

- Hover inspection now works automatically for long line, bar, and compatible
  mixed series, including hidden dots. Dense charts use a constant number of
  interaction elements and support keyboard and touch inspection.

- Cartesian x-axis labels now use measured text widths to skip crowded labels
  instead of truncating every date. Endpoint labels stay inside the plot, and
  responsive resizing adjusts label density without dropping data points.

- Disabled the browser's native tap highlight inside charts so mobile taps no
  longer flash a second color over chart feedback and tooltips.

### Changed

- Raised the per-family JavaScript and CSS gzip budget from 22.8 kB to 23.0 kB
  to accommodate the mobile tap fix with a small margin.

## 0.0.3 - 2026-09-06

### Changed

- Prefer `system-ui` throughout the library, demo, and documentation, with the
  same font stack used for canvas label measurement.

- Removed completed maintainer audits and superseded proposals; refreshed the
  remaining architecture, naming, testing, performance, and release guidance.

- Renamed internal environment flags to `ORCHID_CHARTS_*` and aligned ESLint
  rule names and test globals with Orchid Charts.

- Renamed CSS classes and generated element IDs from `charts2-` to
  `orchid-charts-`, including the demo theme variables. Custom CSS selectors
  targeting the old classes must use the new prefix. Library theme variables
  now use `--orchid-charts-*` instead of `--charts-*`.

- Published static documentation alongside the demo,
  with clearer sizing guidance and readable fluent examples.
- Stabilized demo loading heights, linked documentation calls to action to the
  guides, and clarified chart updates, destruction, and persistent selection.

- Radar inspection now follows measures across every profile, using wide sectors
  and the standard compact series tooltip. Arrow keys move between measures;
  `onSelect` and `point()` now address the measure instead of an entire dataset.
- Radar tooltips keep long series names readable and reserve space for the legend;
  Escape also dismisses a tooltip without a selection callback.

- Limited calendar heatmap cells to 32 CSS pixels so short date ranges remain
  compact, with space below the intensity legend for its text.
- Allowed tooltips to use the chart's available height instead of clipping
  twelve-series lists at 240 pixels.
- Consolidated render metadata, model point lookup, annotation rendering, and
  formatting helpers, with browser-independent model policy tests.
- Added lab fixtures for zero, million-scale, empty, and twelve-parameter inputs
  across every chart family, including copyable examples and validation errors.

- Bubble charts now fit their automatic coordinate domains around complete circles
  on render, update, and resize, preserving explicit pixel radii and the existing API.

- Made auxiliary marker and region labels opaque with thin theme-aware outlines
  for readability over data, retaining secondary text colors and the existing API.

- Unified categorical legends below the plot with compact color dots,
  content-sized items, consistent spacing, and whole-item wrapping.
- Consolidated series and composition legend placement into one shared content
  layout, removing separate Cartesian and radar top-legend calculations.
- Reduced default line point radius to 3 px, outline to 2 px, and separator
  stroke to 3 px without changing inspection targets or the public API.

## 0.0.2 - 2026-09-04

### Changed

- Renamed the public product from Charts2 to Orchid Charts across the demo,
  documentation, repository templates, and release presentation.
- Refreshed the README hero and visual regression references with the Orchid
  logo, permanent card-header copy actions, and Linux Chromium baselines.
- Made CI diagnostics include hidden Vitest attachments and audit only the
  dependency graph shipped to package consumers.

## 0.0.1 - 2026-09-04

### Added

- Twelve frozen named fluent definitions for SVG chart grammars: line, bar, scatter,
  mixed axis, pie, donut, percentage, heatmap, bubble, radar, polar area, and
  timesheet.
- Responsive rendering, export, updates, destruction, accessible chart
  semantics, roving keyboard navigation, tooltips, and persistent selection.
- ESM, CSS, and TypeScript package entry points with zero runtime
  dependencies.
- Browser tests for pointer, hover, pressed, focus, keyboard, selection, mobile,
  dark, full-demo, and individual chart states.
- Automated formatting, linting, type checks, 100% code coverage, performance
  budgets, builds, package inspection, dependency review, and CodeQL analysis.
- GitHub Pages deployment for the product demo and QA laboratory at
  `charts.orchid.software`.

### Changed

- Require JavaScript array literals with three or more elements to place each
  element on its own line, with matching ESLint and Prettier enforcement.
- Require directly returned object literals with two or more properties to
  place each property on its own line.
- Updated the public declaration compatibility gate to TypeScript 7. SonarJS
  remains isolated on TypeScript 5.9.3 until its analyzer supports the newer
  compiler API.
- Switched the unpublished package to ESM-only module-preserving output with
  closed exports and explicit CSS loading.
- Bound each named definition directly to its model and renderer functions so
  root imports can tree-shake unused chart families without subpath imports.
- Added per-family gzip/source gates, SSR import coverage, and a compact
  Chromium/Firefox/WebKit lifecycle suite.
- Added documented no-build/import-map consumption with a native static-server
  test in Chromium, Firefox, and WebKit.
- Corrected the release size gate to use the actual module-preserving package
  baseline while retaining strict per-family and production-source ratchets.

- Reframed the demo as a concise product story with exact API language,
  verifiable release metrics, a stronger usage ending, and a compact release
  footer.
- Moved demanding datasets into an optional Quality Lab disclosure so precision,
  localization, density, signed values, and flat-series evidence remains
  inspectable without overwhelming the primary showcase.
- Aligned the package description, README, and demo around one evidence-backed
  promise: expressive SVG charts, one factory, useful defaults, and zero runtime
  dependencies.
- Reduced the demo index to four real visual families in one proportional row;
  frameless presentation remains a documented Line/Bar configuration instead of
  pretending to be a fifth chart family.
- Rebuilt the family index icons as one SVG language with shared guides, stroke
  weights, radii, fills, and semantic secondary-series color. Individual links
  no longer render cramped hover cards around long labels such as Percentage.

- Replaced the inherited upstream constructor surface with one explicit,
  discriminated configuration contract.
- Split lifecycle, render strategies, domain layout, and stateless support into
  directional architectural boundaries.

### Removed

- Deprecated constructors, the default export, implicit chart types, Sparkline,
  compact aliases, and dormant compatibility code.
