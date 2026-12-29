# Declarative Configuration

The fluent builder is pleasant when your chart is written in JavaScript. When
parameters arrive from PHP, JSON, Hotwire, or a dashboard configuration, they
are already shaped like an associative array. `from(parent, config)` lets you
pass that object directly instead of translating every optional value through
a chain of `if` statements.

## Render a Chart from an Object

Every chart definition exposes `from(parent, config)`. The parent is a CSS
selector or an `Element`, and the returned value is the same runtime instance
as `make(...).render()`.

```js
import { LineChart } from "@orchidsoftware/charts";
import "@orchidsoftware/charts/style.css";

const config = {
  title: "Monthly revenue",
  smooth: true,
  data: {
    labels: ["Jan", "Feb", "Mar", "Apr"],
    datasets: [{ name: "Revenue", values: [42, 48, 57, 63] }],
  },
};

const revenue = LineChart.from("#revenue", config);
```

The config object describes the whole chart. Builders remain available when
you want to compose a chart method by method.

## Treat `null` as Omitted

Optional keys may be `null` or `undefined`. Orchid Charts ignores them, so the
same PHP-shaped payload can work without removing empty fields first.

```js
LineChart.from("#revenue", {
  title: null,
  legend: false,
  tooltip: null,
  yAxis: response.rightAxis ? { position: "right" } : null,
  data: {
    labels: response.labels,
    datasets: response.datasets.map((dataset) => ({
      name: dataset.name,
      values: dataset.values,
      color: dataset.color ?? null,
    })),
  },
});
```

Nullish **object properties** are omitted at every level, including dataset
fields, marker and region fields, gradient endpoints, and heatmap point map
entries. Nullish **array elements** are kept and then validated normally, so a
null label or dataset value still fails with a clear error.

Key validation happens before cleanup. An unsupported key is rejected even when
its value is `null`, so typos never disappear silently. Value validation runs
after cleanup, so omitted optional fields are ignored. Root config and root
`data` must be objects.

## Common Chart Options

Chart types share these chart-level options; heatmaps derive `height` instead:

| Option        | Type            | Description                             |
| ------------- | --------------- | --------------------------------------- |
| `title`       | `string`        | Shows a visible title.                  |
| `description` | `string`        | Adds an accessible SVG description.     |
| `ariaLabel`   | `string`        | Sets the chart's accessible name.       |
| `width`       | `number`        | Uses an explicit width in pixels.       |
| `height`      | `number`        | Sets chart height.                      |
| `colors`      | `string[]`      | Sets the ordered palette for the chart. |
| `onSelect`    | `function`      | Receives a selection or `undefined`.    |
| `data`        | family-specific | Required chart data described below.    |

Heatmaps do not accept `height` because their layout grows with the calendar
range. Timesheets accept all common options and the family-specific options
listed below.

## Shared Options

Series charts accept the common options plus:

| Option        | Type                | Description                      |
| ------------- | ------------------- | -------------------------------- |
| `legend`      | `boolean`           | Shows or hides the legend.       |
| `tooltip`     | `boolean` or object | Hides the tooltip or formats it. |
| `formatLabel` | `function`          | Formats category labels.         |
| `formatValue` | `function`          | Formats values across the chart. |

Cartesian charts (line, bar, scatter, bubble, and mixed) also accept:

| Option        | Type                          | Description                            |
| ------------- | ----------------------------- | -------------------------------------- |
| `axes`        | `boolean`                     | Shows or hides axes.                   |
| `grid`        | `boolean`                     | Shows or hides grid lines.             |
| `valueLabels` | `boolean`                     | Shows or hides direct value labels.    |
| `frameless`   | `boolean`                     | Removes optional presentation layers.  |
| `yAxis`       | `{ position?, formatValue? }` | Changes Y-axis position or formatting. |

An empty `yAxis: {}` uses the defaults. `position` accepts `"left"` or
`"right"`.

## Tooltip Objects

Set `tooltip` to `false` to disable it. Set it to `true` for the default tooltip,
or pass an object to customize formatters. An empty object, `tooltip: {}`,
enables the tooltip with its defaults.

```js
LineChart.from("#revenue", {
  tooltip: {
    formatLabel: (label) => String(label).toUpperCase(),
    formatValue: (value, context) => `${context.datasetName}: ${value}`,
  },
  data: {
    labels: ["Jan", "Feb"],
    datasets: [{ name: "Revenue", values: [42, 48] }],
  },
});
```

The available formatter keys depend on the chart family:

| Chart family | Tooltip formatters             |
| ------------ | ------------------------------ |
| Series       | `formatLabel`, `formatValue`   |
| Heatmap      | `formatDate`, `formatValue`    |
| Timesheet    | `formatDate`, `formatDuration` |

## Chart Data

### Line, Bar, Scatter, Bubble, Mixed, and Composition Charts

Series charts share the same data shape:

```js
{
  labels: ["Jan", "Feb", "Mar"], // optional
  datasets: [
    {
      name: "Revenue",           // optional for a single series
      values: [42, 48, 57],
      color: "#2563eb",          // optional
      opacity: 0.8,              // optional, 0–1
      formatValue: (value) => String(value), // optional
    },
  ],
}
```

Datasets can also carry fallback formatting through `formatValue`. Line
datasets accept `gradient`, `smooth`, `dots`, `dotSize`, `line`, `area`, and
`strokeWidth`. Bar datasets accept `radius`. Mixed datasets require a
`chartType` of `"line"`, `"bar"`, or `"scatter"`.

Scatter datasets accept either numbers or `{ x, y }` points. Bubble datasets
accept `{ x, y, r }` points. Composition charts use numeric dataset values.

Cartesian data can include annotations alongside the series:

```js
{
  labels: ["Jan", "Feb", "Mar"],
  datasets: [{ values: [42, 48, 57] }],
  markers: [{ label: "Target", value: 50, color: null }],
  regions: [{ label: "Expected", range: [40, 60], opacity: 0.2 }],
}
```

### Heatmap

Heatmap data uses date-keyed values and an optional inclusive range:

```js
{
  start: "2026-01-01", // optional, but both bounds are required together
  end: "2026-01-07",
  points: {
    "2026-01-01": 4,
    "2026-01-02": 7,
    "2026-01-03": null,
  },
}
```

Point keys are ISO calendar dates or decimal Unix seconds. `null` or
`undefined` entries omit a day; every explicit point value must be a finite
number. Ranges are inclusive.

### Timesheet

Timesheet data requires a non-empty `tasks` array:

```js
{
  start: "2026-01-01T00:00:00Z", // optional
  end: "2026-01-31T23:59:59Z",   // optional
  tasks: [
    {
      label: "Build",
      start: "2026-01-02",
      end: "2026-01-05",
      group: "Engineering",      // optional
      color: "#2563eb",          // optional
    },
  ],
}
```

Date-only strings are normalized to UTC. Date-time strings must include a
timezone offset or `Z`.

## Family Options

Beyond the shared options, each chart type accepts the following keys:

| Chart type | Additional options                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Line       | `smooth`, `dots`, `dotSize`, `line`, `area`, `gradient`, `strokeWidth`                           |
| Bar        | `horizontal`, `stacked`, `radius`                                                                |
| Scatter    | `dots`                                                                                           |
| Bubble     | `dots`                                                                                           |
| Mixed      | `gradient`                                                                                       |
| Pie, Donut | `maxSlices`, `startAngle`, `padAngle`, `cornerRadius`                                            |
| Percentage | `maxSlices`, `radius`                                                                            |
| Radar      | `strokeWidth`                                                                                    |
| Polar area | `padAngle`, `cornerRadius`                                                                       |
| Heatmap    | `countLabel`, `radius`, `tooltip`                                                                |
| Timesheet  | `radius`, `axes`, `grid`, `valueLabels`, `formatDate`, `formatDuration`, `formatTick`, `tooltip` |

`gradient` accepts a boolean or `{ fromOpacity, toOpacity }`, with both
opacities between `0` and `1`.

## Updating Data

`update(data)` accepts the same family data shape and applies the same
nullish cleanup and key validation as `from`. Chart options stay fixed for the
lifetime of the instance; replace the chart if its family or configuration
changes.

```js
const revenue = LineChart.from("#revenue", config);

revenue.update({
  labels: ["May", "Jun"],
  datasets: [{ name: "Revenue", values: [68, 76], color: null }],
});
```

Validation runs before the mounted SVG is replaced. If the new data is invalid,
`update()` throws and the current chart remains intact.

## TypeScript

The package exports a config type for every chart family, along with input
types for datasets, annotations, heatmap points, timesheet tasks, formatters,
and axis or tooltip options. Nullable optional properties are typed as `T | null`
so payloads built from PHP or JSON fit without casts.

```ts
import { LineChart, type DeclarativeLineChartConfig } from "@orchidsoftware/charts";

const config: DeclarativeLineChartConfig = {
  title: "Monthly revenue",
  smooth: true,
  yAxis: { position: "right" },
  data: {
    labels: ["Jan", "Feb"],
    datasets: [{ values: [42, 48], color: null }],
  },
};

const revenue = LineChart.from("#revenue", config);
```

See the [API reference](./api-reference.md) for runtime methods and the
[Customization](./customization.md) guide for visual options.
