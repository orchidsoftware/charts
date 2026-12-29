import {
  BarChart,
  BubbleChart,
  DonutChart,
  HeatmapChart,
  LineChart,
  MixedChart,
  PercentageChart,
  PieChart,
  PolarAreaChart,
  RadarChart,
  ScatterChart,
  TimesheetChart,
  type BarChartBuilder,
  type BubbleChartBuilder,
  type DeclarativeLineChartConfig,
  type DonutChartBuilder,
  type HeatmapChartBuilder,
  type LineChartBuilder,
  type MixedChartBuilder,
  type PercentageChartBuilder,
  type PieChartBuilder,
  type PolarAreaChartBuilder,
  type RadarChartBuilder,
  type ScatterChartBuilder,
  type TimesheetChartBuilder,
} from "../src/index.js";

LineChart.make("#line") satisfies LineChartBuilder;
BarChart.make("#bar") satisfies BarChartBuilder;
ScatterChart.make("#scatter") satisfies ScatterChartBuilder;
MixedChart.make("#mixed") satisfies MixedChartBuilder;
BubbleChart.make("#bubble") satisfies BubbleChartBuilder;
PieChart.make("#pie") satisfies PieChartBuilder;
DonutChart.make("#donut") satisfies DonutChartBuilder;
PercentageChart.make("#percentage") satisfies PercentageChartBuilder;
RadarChart.make("#radar") satisfies RadarChartBuilder;
PolarAreaChart.make("#polar") satisfies PolarAreaChartBuilder;
HeatmapChart.make("#heatmap") satisfies HeatmapChartBuilder;
TimesheetChart.make("#timesheet") satisfies TimesheetChartBuilder;

const line = LineChart.make("#line")
  .labels(["Jan", "Feb"])
  .dataset("Revenue", [1, 2], (dataset) => dataset.gradient().smooth().dotSize(4))
  .marker("Target", 2)
  .region("Expected", [1, 3])
  .render();
line.update({ labels: ["Mar"], datasets: [{ name: "Revenue", values: [3] }] });
line.point()?.values satisfies readonly (number | undefined)[] | undefined;

const scatter = ScatterChart.make("#scatter")
  .dataset("Observed", [{ x: 1, y: 2 }])
  .render();
scatter.point()?.datasetIndex satisfies number | undefined;

MixedChart.make("#mixed")
  .line("Plan", [1, 2], (dataset) => dataset.gradient())
  .bar("Actual", [2, 3], (dataset) => dataset.radius(3))
  .scatter("Events", [{ x: 1, y: 2 }], (dataset) => dataset.opacity(0.5));

HeatmapChart.make("#heatmap")
  .points({ "2026-01-01": 2 })
  .tooltip((tooltip) => tooltip.formatDate(String));
TimesheetChart.make("#timesheet").task("Build", "2026-01-01", "2026-01-02");

// @ts-expect-error Heatmaps do not expose legends.
HeatmapChart.make("#heatmap").legend(true);
// @ts-expect-error Heatmaps derive their height from the adaptive calendar layout.
HeatmapChart.make("#heatmap").height(240);
// @ts-expect-error Radar does not expose Cartesian markers.
RadarChart.make("#radar").marker("Target", 2);
// @ts-expect-error Percentage does not expose sector start angles.
PercentageChart.make("#percentage").startAngle(90);
// @ts-expect-error Mixed positional datasets must name a concrete mark type.
MixedChart.make("#mixed").dataset([1, 2]);
// @ts-expect-error Bubble points require radius.
BubbleChart.make("#bubble").dataset([{ x: 1, y: 2 }]);
// @ts-expect-error A bar dataset callback does not expose gradient.
BarChart.make("#bar").dataset([1], (dataset) => dataset.gradient());

scatter.point()?.label satisfies string | number | undefined;
PieChart.make("#pie")
  .dataset([1, 2])
  .onSelect((selection) => {
    if (!selection) return;
    selection.label satisfies string | number;
    // @ts-expect-error Generated composition labels require narrowing before string methods.
    selection.label.toUpperCase();
    if (typeof selection.label === "string") selection.label.toUpperCase();
  });

const declarativeLineConfig: DeclarativeLineChartConfig = {
  title: null,
  description: "Declarative revenue",
  ariaLabel: null,
  width: null,
  height: 260,
  colors: null,
  onSelect: null,
  legend: null,
  tooltip: {
    formatLabel: null,
    formatValue: (value, context) => `${context.datasetName}: ${value}`,
  },
  formatLabel: null,
  formatValue: (value) => String(value),
  axes: null,
  grid: null,
  valueLabels: null,
  frameless: null,
  yAxis: {
    position: "right",
    formatValue: null,
  },
  smooth: null,
  dots: null,
  dotSize: null,
  line: null,
  area: null,
  gradient: {
    fromOpacity: null,
    toOpacity: 0.6,
  },
  strokeWidth: null,
  data: {
    labels: ["Jan", "Feb"],
    markers: [{ label: "Target", value: 2, color: null, formatLabel: null }],
    regions: [{ label: "Expected", range: [1, 3], labelPosition: null }],
    datasets: [
      {
        name: "Revenue",
        values: [1, 2],
        color: null,
        opacity: null,
        formatValue: null,
        gradient: { fromOpacity: 0.2, toOpacity: null },
        smooth: null,
        dots: null,
        dotSize: null,
        line: null,
        area: null,
        strokeWidth: null,
      },
    ],
  },
};

const declarativeLine = LineChart.from("#line", declarativeLineConfig);
declarativeLine.update({
  labels: null,
  markers: null,
  regions: null,
  datasets: [{ values: [3], gradient: null }],
});
declarativeLine.point()?.values satisfies readonly (number | undefined)[] | undefined;

BarChart.from("#bar", {
  horizontal: true,
  stacked: null,
  radius: null,
  yAxis: {},
  tooltip: {},
  data: { datasets: [{ values: [1, 2], radius: null }] },
});
ScatterChart.from("#scatter", {
  dots: true,
  data: { labels: null, datasets: [{ values: [1, { x: 2, y: 3 }] }] },
});
BubbleChart.from("#bubble", {
  dots: null,
  data: { datasets: [{ values: [{ x: 1, y: 2, r: 3 }] }] },
}).point()?.r satisfies number | undefined;
MixedChart.from("#mixed", {
  gradient: null,
  data: {
    labels: ["Jan"],
    datasets: [
      { chartType: "line", values: [1], gradient: { fromOpacity: null } },
      { chartType: "bar", values: [2], radius: null },
      { chartType: "scatter", values: [{ x: 3, y: 4 }, 5], color: null },
    ],
  },
}).point()?.chartType satisfies "line" | "bar" | "scatter" | undefined;
PieChart.from("#pie", {
  maxSlices: null,
  startAngle: null,
  padAngle: null,
  cornerRadius: null,
  data: { datasets: [{ values: [1, 2], color: null }] },
}).point()?.values satisfies readonly (number | undefined)[] | undefined;
DonutChart.from("#donut", {
  data: { labels: null, datasets: [{ values: [1, 2] }] },
});
PercentageChart.from("#percentage", {
  maxSlices: null,
  radius: null,
  data: { datasets: [{ values: [1, 2] }] },
});
RadarChart.from("#radar", {
  strokeWidth: null,
  data: { datasets: [{ values: [1, 2] }] },
});
PolarAreaChart.from("#polar", {
  padAngle: null,
  cornerRadius: null,
  data: { datasets: [{ values: [1, 2] }] },
});
HeatmapChart.from("#heatmap", {
  title: null,
  width: null,
  countLabel: null,
  radius: null,
  tooltip: { formatDate: null, formatValue: null },
  data: {
    start: "2026-01-01",
    end: "2026-01-03",
    points: { "2026-01-01": 2, "2026-01-02": null },
  },
}).point()?.date satisfies Date | undefined;
TimesheetChart.from("#timesheet", {
  title: null,
  height: null,
  radius: null,
  axes: true,
  grid: null,
  valueLabels: null,
  formatDate: null,
  formatDuration: null,
  formatTick: null,
  tooltip: { formatDate: null, formatDuration: (milliseconds) => String(milliseconds) },
  data: {
    start: "2026-01-01T00:00:00Z",
    end: null,
    tasks: [{ label: "Build", start: "2026-01-01", end: "2026-01-02", group: null }],
  },
}).point()?.label satisfies string | undefined;

LineChart.from("#line", {
  onSelect: (selection) => {
    if (selection) selection.dataset satisfies string;
    // @ts-expect-error Declarative line selection is a series selection.
    selection?.color;
  },
  data: { datasets: [{ values: [1] }] },
});
PieChart.from("#pie", {
  onSelect: (selection) => {
    if (selection) selection.color satisfies string;
    // @ts-expect-error Declarative pie selection is a composition selection.
    selection?.dataset;
  },
  data: { datasets: [{ values: [1] }] },
});

// @ts-expect-error Declarative configs require chart data.
LineChart.from("#line", { title: "Missing data" });
// @ts-expect-error Declarative line configs reject Cartesian-only bar options.
LineChart.from("#line", { horizontal: true, data: { datasets: [{ values: [1] }] } });
// @ts-expect-error Declarative bar datasets do not support line dots.
BarChart.from("#bar", { data: { datasets: [{ values: [1], dots: true }] } });
// @ts-expect-error Declarative line datasets require numeric values.
LineChart.from("#line", { data: { datasets: [{ values: ["1"] }] } });
// @ts-expect-error Nullish values inside arrays are not removed by cleanup.
LineChart.from("#line", { data: { datasets: [{ values: [1, null] }] } });
LineChart.from("#line", {
  // @ts-expect-error Declarative tooltip records expose only series formatters.
  tooltip: { formatDate: String },
  data: { datasets: [{ values: [1] }] },
});
// @ts-expect-error Declarative tooltips must be booleans or option records.
LineChart.from("#line", { tooltip: "always", data: { datasets: [{ values: [1] }] } });
// @ts-expect-error Declarative yAxis options require an object.
LineChart.from("#line", { yAxis: "left", data: { datasets: [{ values: [1] }] } });
// @ts-expect-error Declarative yAxis records reject unsupported keys.
LineChart.from("#line", { yAxis: { position: "top" }, data: { datasets: [{ values: [1] }] } });
LineChart.from("#line", {
  // @ts-expect-error Declarative markers require a label.
  data: { datasets: [{ values: [1] }], markers: [{ value: 1 }] },
});
// @ts-expect-error Declarative scatter points require both coordinates.
ScatterChart.from("#scatter", { data: { datasets: [{ values: [{ x: 1 }] }] } });
// @ts-expect-error Declarative bubble points require radius.
BubbleChart.from("#bubble", { data: { datasets: [{ values: [{ x: 1, y: 2 }] }] } });
MixedChart.from("#mixed", {
  // @ts-expect-error Declarative mixed datasets require a supported chart type.
  data: { datasets: [{ chartType: "area", values: [1] }] },
});
// @ts-expect-error Declarative pie configs reject Cartesian options.
PieChart.from("#pie", { horizontal: true, data: { datasets: [{ values: [1] }] } });
PercentageChart.from("#percentage", {
  // @ts-expect-error Declarative pie tooltips do not expose radial options.
  tooltip: { formatDuration: String },
  data: { datasets: [{ values: [1] }] },
});
// @ts-expect-error Declarative heatmaps derive their height from the calendar layout.
HeatmapChart.from("#heatmap", { height: 220, data: { points: { "2026-01-01": 1 } } });
// @ts-expect-error Declarative heatmaps do not expose legends.
HeatmapChart.from("#heatmap", { legend: true, data: { points: { "2026-01-01": 1 } } });
HeatmapChart.from("#heatmap", {
  // @ts-expect-error Declarative heatmap tooltips use date and value formatters.
  tooltip: { formatLabel: String },
  data: { points: { "2026-01-01": 1 } },
});
TimesheetChart.from("#timesheet", {
  // @ts-expect-error Declarative timesheets do not expose frameless mode.
  frameless: true,
  data: { tasks: [{ label: "Build", start: "2026-01-01", end: "2026-01-02" }] },
});
TimesheetChart.from("#timesheet", {
  // @ts-expect-error Declarative timesheets use dedicated date formatting options.
  formatLabel: String,
  data: { tasks: [{ label: "Build", start: "2026-01-01", end: "2026-01-02" }] },
});
TimesheetChart.from("#timesheet", {
  // @ts-expect-error Declarative timesheet tasks require a label.
  data: { tasks: [{ start: "2026-01-01", end: "2026-01-02" }] },
});
// @ts-expect-error Nullish options must keep their declared primitive type.
LineChart.from("#line", { height: "tall", data: { datasets: [{ values: [1] }] } });
