# Customization

Orchid Charts starts with product-ready defaults. Add only the methods that change
the result you need.

## Set the Size

Charts follow their container's content width by default. Use `height()` to set
the height, or `width()` for a fixed width. Add surrounding space with CSS padding
on the container.

```js
import { LineChart } from "@orchidsoftware/charts";

LineChart.make("#revenue")
  .dataset([42, 48, 57])
  .height(280)
  .render();
```

Heatmaps calculate their height automatically to keep day cells square and do
not support `height()`.

## Set chart typography

Override chart text with CSS. Layout measures the rendered SVG text, so the
package's default font sizes are optional.

```css
.analytics-card .orchid-charts-label,
.analytics-card .orchid-charts-legend {
  font-size: 14px;
}

.analytics-card .orchid-charts-annotation {
  font: 400 14px/1.4 system-ui;
}
```

Axes reserve space for their actual text and sample labels when needed. Wrapped
labels use the computed line height. Radial and temporal labels truncate to their
available width and retain their full accessible text. Timesheets can grow taller
when larger task labels need more row space. A visible chart title gets its own
measured band above the plot. After changing CSS, call `update()`
or resize the chart to recalculate its layout. Load custom web fonts before the
first render, or update the chart after those fonts finish loading.

## Choose Chart Colors

Pass colors in the order they should be used. The palette repeats when there
are more series or categories than colors.

```js
import { BarChart } from "@orchidsoftware/charts";

BarChart.make("#orders")
  .labels(["Web", "Retail", "Partners"])
  .dataset("Orders", [124, 86, 43])
  .colors(["#2563eb", "#8b5cf6", "#f59e0b"])
  .render();
```

For series charts, colors are assigned by dataset. For pie, donut, percentage,
and polar area charts, colors are assigned by category. A heatmap uses the
palette as a low-to-high intensity scale.

To change one dataset without changing the chart palette, pass a color directly:

```js
import { LineChart } from "@orchidsoftware/charts";

LineChart.make("#revenue")
  .dataset("Actual", [42, 48, 57], "#2563eb")
  .dataset("Plan", [45, 50, 55], "#94a3b8")
  .render();
```

### CSS Color Variables

Data colors can reference a CSS variable defined on the chart host or an ancestor:

```css
#revenue {
  --revenue-color: #2563eb;
}
```

```js
LineChart.make("#revenue")
  .dataset("Revenue", [42, 48, 57], "var(--revenue-color)")
  .render();
```

The variable must resolve to a supported color when `render()` or `update()` is
called. A missing variable without a fallback throws a `TypeError` before
replacing the host content or the current chart. Follow the
[stylesheet readiness guidance](#stylesheet-readiness) when
loading theme CSS separately. For an intentionally optional variable, provide
a fallback such as `var(--revenue-color, #2563eb)`.

### Stylesheet Readiness

`render()` and `update()` are synchronous. The application supplies the host and
loads the chart stylesheet and any theme styles before calling them. Importing
the JavaScript module does not guarantee that a separately loaded stylesheet is
ready; this ordering can leave CSS color variables unresolved in WebKit on a
cold page load.

For an initial page load, wait for the page's stylesheet links instead of the
window's `load` event. A link's `sheet` property is available once its CSS and
imported stylesheets are ready, so waiting for only those links keeps unrelated
third-party scripts from delaying the chart. `DOMContentLoaded` alone does not
guarantee stylesheet readiness.

```js
function whenStylesheetsAreReady(render) {
  const pending = [...document.querySelectorAll('link[rel="stylesheet"]')].filter(
    (link) => !link.sheet,
  );

  if (pending.length === 0) {
    render();
    return;
  }

  Promise.all(
    pending.map(
      (link) =>
        new Promise((resolve) => {
          link.addEventListener("load", resolve, { once: true });
          link.addEventListener("error", resolve, { once: true });
        }),
    ),
  ).then(render);
}

whenStylesheetsAreReady(() => {
  LineChart.make("#revenue").dataset("Revenue", [42, 48, 57]).render();
});
```

For dynamically loaded themes, use the stylesheet's `load`/`error` events or
the framework's asset-loading lifecycle instead. Handle a failed stylesheet
request in the application; after the styles are ready, retry `render()` or
`update()`.

## Match the Surrounding Interface

Orchid Charts uses CSS variables for shared surface colors. Override them on a page,
card, or chart host:

```css
.analytics-card {
  --orchid-charts-label-color: #e2e8f0;
  --orchid-charts-secondary-label-color: #94a3b8;
  --orchid-charts-axis-line-color: #334155;
  --orchid-charts-tooltip-bg: rgb(15 23 42 / 96%);
  --orchid-charts-tooltip-value: #f8fafc;
  --orchid-charts-focus-ring: #38bdf8;
  --orchid-charts-mark-separator: #0f172a;
  --orchid-charts-point-fill: #0f172a;
}
```

This is usually enough for a dark card or branded product surface. Keep data
colors in `colors()` so they remain explicit and readable.

### Hover appearance

Style temporary category and point inspection separately from keyboard focus and
persistent selection. `--orchid-charts-hover-fill` accepts a CSS color, including
its alpha; its default retains the blue accent at 8% opacity. Both pointer hover
and touch inspection use it. Active selection and keyboard focus keep the focus
color.

```css
.analytics-card {
  --orchid-charts-hover-fill: rgb(237 238 240 / 50%);
  --orchid-charts-hover-blend-mode: multiply;
}
```

The blend mode defaults to `normal`. Use `multiply` on a light chart surface to
keep a pale overlay from washing out the data beneath it. For a dark surface,
use a suitable translucent light fill with `normal`. No component selectors or
pointer media queries are needed in the consuming application.

## Change the Presentation

Common chart-wide methods describe the result directly:

```js
import { LineChart } from "@orchidsoftware/charts";

const compactTrend = LineChart.make("#trend")
  .dataset([12, 18, 16, 25])
  .height(90)
  .smooth()
  .gradient()
  .frameless()
  .render();
```

- Line: `smooth()`, `gradient()`, `area()`, `dots(false)`, `strokeWidth(value)`.
- Bar: `horizontal()`, `stacked()`, `radius(value)`.
- Cartesian: `axes(false)`, `grid(false)`, `valueLabels(false)`, `frameless()`.
- Pie and donut: `maxSlices(value)`, `startAngle(value)`, `padAngle(value)`,
  `cornerRadius(value)`.
- Percentage: `maxSlices(value)`, `radius(value)`.
- Polar area: `padAngle(value)`, `cornerRadius(value)`.
- Radar: `strokeWidth(value)`.
- Heatmap: `countLabel(value)`, `radius(value)`.
- Timesheet: `axes(false)`, `grid(false)`, `valueLabels(false)`, `radius(value)`.

Boolean conventions use the short form when enabled. Their optional boolean
argument is useful for conditional code, such as `.stacked(isCompact)`.

## Format Labels and Values

Cartesian x-axis labels automatically skip categories when complete formatted
labels would overlap. The chart retains the first and last labels whenever both
fit, and recalculates the spacing when its container resizes. Only axis labels
are skipped; data points and their inspection behavior are unchanged. A label
wider than the entire plot can still be truncated. Date strings are displayed as
provided; use `formatLabel()` to choose a shorter date format for your locale.

Use chart-level formatters when the same rule should apply everywhere:

```js
import { BarChart } from "@orchidsoftware/charts";

BarChart.make("#revenue")
  .labels(["Starter", "Team", "Business"])
  .dataset("MRR", [12400, 28600, 53100])
  .formatValue((value) => `$${Math.round(value / 1000)}k`)
  .formatLabel((label) => label.toUpperCase())
  .render();
```

Customize only the tooltip when the axis should stay compact:

```js
import { LineChart } from "@orchidsoftware/charts";

LineChart.make("#revenue")
  .dataset("Revenue", [12400, 28600, 53100])
  .tooltip((tooltip) => {
    tooltip.formatValue((value) => `$${value.toLocaleString()}`);
  })
  .render();
```

Categorical legends sit below the plot, with a color dot beside each label.
Items fit their text and wrap together on narrow containers.

Legend layout respects CSS overrides to font size, family, and weight when
`render()` or `update()` runs. Load custom fonts before calling these methods
so the layout uses the intended font metrics.

Pass `false` to `tooltip()` or `legend()` when that layer does not help the
reader.

## Inspect Dense Series

Hover inspection works automatically on line, bar, and compatible mixed charts,
including long date ranges and lines configured with `.dots(false)`. The tooltip
shows all series at the nearest category. No point-count option is required.

Dense charts use one reusable hit area and highlight instead of creating a DOM
node for every category. Focus the chart and use arrow keys to inspect neighboring
categories, or Home and End to reach the first and last. Touch pins a preview;
Escape or a tap outside dismisses it. Use `.tooltip(false)` to disable tooltips.

## Add Context to a Cartesian Chart

Markers show a target or threshold. Regions show a meaningful range.

```js
import { LineChart } from "@orchidsoftware/charts";

LineChart.make("#response-time")
  .labels(["Mon", "Tue", "Wed", "Thu", "Fri"])
  .dataset("p95", [180, 210, 195, 240, 205])
  .marker("Target", 200, "#dc2626")
  .region("Healthy", [0, 200], "#16a34a")
  .render();
```

Line, bar, scatter, bubble, and mixed charts support markers and regions.
Marker labels use the primary text color at full opacity. Region labels use the
secondary text color. Both use regular text,
without an outline by default. Region opacity affects the band, not its label.
Set `--orchid-charts-annotation-halo` on the host to add an outline in that color:

```css
#response-time {
	--orchid-charts-annotation-halo: var(--orchid-charts-mark-separator);
}
```

Use the `labelColor()` scope method to override one annotation's text color.
High-contrast and forced-colors modes retain their accessibility styles.

## Customize One Dataset

Use a dataset callback only when one series needs different treatment:

```js
import { LineChart } from "@orchidsoftware/charts";

LineChart.make("#revenue")
  .dataset("Actual", [42, 48, 57], (dataset) => {
    dataset
      .color("#2563eb")
      .strokeWidth(3)
      .dots(true);
  })
  .dataset("Plan", [45, 50, 55], (dataset) => {
    dataset
      .color("#94a3b8")
      .opacity(0.7)
      .dots(false);
  })
  .render();
```

Start with chart-wide methods. Reach for a callback only when a single dataset,
axis, marker, region, or tooltip must differ.

Continue with [Updates and interaction](./updates-and-interaction.md) to connect
the finished chart to your application.
