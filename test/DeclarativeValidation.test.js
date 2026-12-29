import { beforeEach, describe, expect, it } from "vitest";

import {
  BarChart,
  BubbleChart,
  HeatmapChart,
  LineChart,
  MixedChart,
  PieChart,
  ScatterChart,
  TimesheetChart,
} from "../src/index.js";
import "../src/styles.css";

const lineData = () => ({ labels: ["A"], datasets: [{ name: "Actual", values: [1] }] });
const heatmapData = () => ({ points: { "2026-01-01": 1 } });
const timesheetData = () => ({ tasks: [{ label: "A", start: "2026-01-01", end: "2026-01-02" }] });

function expectFailure(callback, message) {
  expect(callback).toThrow(message);
}

describe("declarative configuration validation", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it.each([
    ["non-record config", LineChart, null, "Chart config must be an object"],
    ["array config", LineChart, [], "Chart config must be an object"],
    [
      "unknown config key",
      LineChart,
      { data: lineData(), unknown: true },
      "Unsupported chart config key: unknown",
    ],
    [
      "unknown config key with null",
      LineChart,
      { data: lineData(), unknown: null },
      "Unsupported chart config key: unknown",
    ],
    [
      "non-Cartesian config key",
      PieChart,
      { data: { datasets: [{ values: [1] }] }, horizontal: null },
      "Unsupported chart config key: horizontal",
    ],
    [
      "heatmap config key",
      HeatmapChart,
      { data: heatmapData(), legend: null },
      "Unsupported chart config key: legend",
    ],
    [
      "timesheet config key",
      TimesheetChart,
      { data: timesheetData(), frameless: null },
      "Unsupported chart config key: frameless",
    ],
    [
      "unknown tooltip key",
      LineChart,
      { data: lineData(), tooltip: { bad: null } },
      "Unsupported tooltip option key: bad",
    ],
    [
      "heatmap tooltip key",
      HeatmapChart,
      { data: heatmapData(), tooltip: { formatLabel: null } },
      "Unsupported tooltip option key: formatLabel",
    ],
    [
      "timesheet tooltip key",
      TimesheetChart,
      { data: timesheetData(), tooltip: { formatValue: null } },
      "Unsupported tooltip option key: formatValue",
    ],
    [
      "string tooltip",
      LineChart,
      { data: lineData(), tooltip: "off" },
      "tooltip must be a boolean or an object",
    ],
    ["array tooltip", LineChart, { data: lineData(), tooltip: [] }, "tooltip must be a boolean or an object"],
    [
      "invalid tooltip formatter",
      LineChart,
      { data: lineData(), tooltip: { formatLabel: "wrong" } },
      "formatLabel must be a function",
    ],
    [
      "unknown axis key",
      LineChart,
      { data: lineData(), yAxis: { bad: null } },
      "Unsupported yAxis option key: bad",
    ],
    ["string axis", LineChart, { data: lineData(), yAxis: "left" }, "yAxis must be an object"],
    ["array axis", LineChart, { data: lineData(), yAxis: [] }, "yAxis must be an object"],
    [
      "invalid axis formatter",
      LineChart,
      { data: lineData(), yAxis: { formatValue: "wrong" } },
      "must be a function",
    ],
    [
      "unknown gradient key",
      LineChart,
      { data: lineData(), gradient: { bad: null } },
      "Unsupported gradient option: bad",
    ],
    [
      "invalid gradient value",
      LineChart,
      { data: lineData(), gradient: "soft" },
      "gradient must be a boolean or GradientOptions object",
    ],
  ])("rejects %s", (_name, definition, config, message) => {
    expectFailure(() => definition.from("#chart", config), message);
  });

  it("rejects derived heatmap height through the builder boundary", () => {
    expectFailure(
      () => HeatmapChart.from("#chart", { height: 180, data: heatmapData() }),
      "Heatmap height is derived from its adaptive calendar layout",
    );
  });
});

describe("declarative data validation", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it.each([
    [
      "non-record heatmap points",
      HeatmapChart,
      { data: { points: "bad" } },
      "points must contain at least one entry",
    ],
    [
      "empty heatmap points",
      HeatmapChart,
      { data: { points: {} } },
      "points must contain at least one entry",
    ],
    [
      "non-finite heatmap point",
      HeatmapChart,
      { data: { points: { "2026-01-01": "bad" } } },
      "heatmap point values must be finite numbers",
    ],
    [
      "unknown heatmap key",
      HeatmapChart,
      { data: { ...heatmapData(), unknown: null } },
      "Unsupported heatmap data key: unknown",
    ],
    [
      "partial heatmap range",
      HeatmapChart,
      { data: { ...heatmapData(), start: "2026-01-01" } },
      "Heatmap range requires both start and end",
    ],
    [
      "unknown timesheet key",
      TimesheetChart,
      { data: { ...timesheetData(), unknown: null } },
      "Unsupported timesheet data key: unknown",
    ],
    [
      "missing timesheet tasks",
      TimesheetChart,
      { data: { start: "2026-01-01" } },
      "Timesheet data requires a non-empty tasks array",
    ],
    [
      "empty timesheet tasks",
      TimesheetChart,
      { data: { tasks: [] } },
      "Timesheet data requires a non-empty tasks array",
    ],
    [
      "non-array timesheet tasks",
      TimesheetChart,
      { data: { tasks: "bad" } },
      "Timesheet data requires a non-empty tasks array",
    ],
    [
      "unknown timesheet task key",
      TimesheetChart,
      { data: { tasks: [{ ...timesheetData().tasks[0], extra: null }] } },
      "Unsupported task key: extra",
    ],
    [
      "non-record timesheet task",
      TimesheetChart,
      { data: { tasks: [null] } },
      "task must be an object or positional task arguments",
    ],
    [
      "null required task label",
      TimesheetChart,
      { data: { tasks: [{ label: null, start: "2026-01-01", end: "2026-01-02" }] } },
      "task label must be a non-empty string",
    ],
    [
      "unknown scatter point key",
      ScatterChart,
      { data: { datasets: [{ values: [{ x: 1, y: 2, extra: null }] }] } },
      "Unsupported scatter point key: extra",
    ],
    [
      "unknown bubble point key",
      BubbleChart,
      { data: { datasets: [{ values: [{ x: 1, y: 2, r: 3, extra: null }] }] } },
      "Unsupported bubble point key: extra",
    ],
    [
      "scatter dataset without values",
      ScatterChart,
      { data: { datasets: [{ name: "Empty" }] } },
      "Each dataset requires a non-empty array of values",
    ],
    [
      "null required scatter point",
      ScatterChart,
      { data: { datasets: [{ values: [null] }] } },
      "scatter points must be objects with finite coordinates",
    ],
  ])("checks %s", (_name, definition, config, message) => {
    expectFailure(() => definition.from("#chart", config), message);
  });

  it("accepts a single explicit timesheet bound", () => {
    expect(() =>
      TimesheetChart.from("#chart", { data: { ...timesheetData(), end: "2026-01-03" } }),
    ).not.toThrow();
  });

  it.each([
    ["null data", LineChart, { data: null }, "Chart data must be an object"],
    ["array data", LineChart, { data: [] }, "Chart data must be an object"],
    ["string data", LineChart, { data: "bad" }, "Chart data must be an object"],
    ["missing data", LineChart, {}, "Chart data must be an object"],
    [
      "unknown series data key",
      LineChart,
      { data: { ...lineData(), unknown: null } },
      "Unsupported chart data key: unknown",
    ],
    [
      "non-Cartesian annotations",
      PieChart,
      { data: { datasets: [{ values: [1] }], markers: null } },
      "Unsupported chart data key: markers",
    ],
    [
      "unknown dataset key",
      LineChart,
      { data: { labels: ["A"], datasets: [{ values: [1], unknown: null }] } },
      "Unsupported dataset key: unknown",
    ],
    [
      "unknown dataset gradient key",
      LineChart,
      { data: { labels: ["A"], datasets: [{ values: [1], gradient: { bad: null } }] } },
      "Unsupported gradient option: bad",
    ],
    [
      "bar dataset line key",
      BarChart,
      { data: { datasets: [{ values: [1], gradient: null }] } },
      "Unsupported dataset key: gradient",
    ],
    [
      "mixed dataset without chartType",
      MixedChart,
      { data: { datasets: [{ values: [1] }] } },
      "Mixed dataset chartType must be line, bar, or scatter",
    ],
    [
      "mixed dataset unknown chartType",
      MixedChart,
      { data: { datasets: [{ chartType: "area", values: [1] }] } },
      "Mixed dataset chartType must be line, bar, or scatter",
    ],
    [
      "mixed bar dataset line key",
      MixedChart,
      { data: { datasets: [{ chartType: "bar", values: [1], smooth: null }] } },
      "Unsupported dataset key: smooth",
    ],
    ["non-record dataset", LineChart, { data: { datasets: [null] } }, "Each dataset must be an object"],
    [
      "null array value",
      LineChart,
      { data: { datasets: [{ name: "Actual", values: [1, null] }] } },
      "Dataset value 2 must be finite",
    ],
    ["missing datasets", LineChart, { data: { labels: ["A"] } }, "Chart data requires at least one dataset"],
    [
      "non-array datasets",
      LineChart,
      { data: { datasets: "bad" } },
      "Chart data requires at least one dataset",
    ],
    ["null datasets", LineChart, { data: { datasets: null } }, "Chart data requires at least one dataset"],
    ["empty datasets", LineChart, { data: { datasets: [] } }, "Chart data requires at least one dataset"],
    [
      "markers collection",
      LineChart,
      { data: { ...lineData(), markers: "bad" } },
      "markers must be an array",
    ],
    ["regions collection", LineChart, { data: { ...lineData(), regions: {} } }, "regions must be an array"],
    [
      "unknown marker key",
      LineChart,
      { data: { ...lineData(), markers: [{ label: "M", value: 1, bad: null }] } },
      "Unsupported marker key: bad",
    ],
    [
      "unknown region key",
      LineChart,
      { data: { ...lineData(), regions: [{ label: "R", range: [1, 2], bad: null }] } },
      "Unsupported region key: bad",
    ],
    [
      "non-record marker",
      LineChart,
      { data: { ...lineData(), markers: [null] } },
      "marker must be an object or positional marker arguments",
    ],
    [
      "non-record region",
      LineChart,
      { data: { ...lineData(), regions: [null] } },
      "region must be an object or positional region arguments",
    ],
    [
      "null region range",
      LineChart,
      { data: { ...lineData(), regions: [{ label: "R", range: [1, null] }] } },
      "region range must contain exactly two finite numbers",
    ],
  ])("rejects %s", (_name, definition, config, message) => {
    expectFailure(() => definition.from("#chart", config), message);
  });
});

describe("declarative updates remain atomic", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("rejects an unknown update key even when its value is null", () => {
    const chart = LineChart.from("#chart", { data: lineData() });
    const before = chart.toSvg();

    expectFailure(
      () => chart.update({ ...lineData(), unknown: null }),
      "Unsupported chart data key: unknown",
    );
    expect(chart.toSvg()).toBe(before);
    expect(chart.point(0)).toEqual({ index: 0, label: "A", values: [1] });
  });

  it("rejects nested update keys before cleanup and preserves the render", () => {
    document.body.innerHTML = '<div id="chart"></div><div id="pie"></div>';
    const heatmap = HeatmapChart.from("#chart", { data: heatmapData() });
    const beforeHeatmap = heatmap.toSvg();
    const pie = PieChart.from("#pie", { data: { datasets: [{ values: [1] }] } });
    const beforePie = pie.toSvg();

    expectFailure(
      () => heatmap.update({ points: { "2026-01-01": 1 }, unknown: null }),
      "Unsupported heatmap data key: unknown",
    );
    expectFailure(
      () => pie.update({ datasets: [{ values: [1], unknown: null }] }),
      "Unsupported dataset key: unknown",
    );
    expect(heatmap.toSvg()).toBe(beforeHeatmap);
    expect(pie.toSvg()).toBe(beforePie);
  });
});
