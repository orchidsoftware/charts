import { beforeEach, describe, expect, it } from "vitest";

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
} from "../src/index.js";
import "../src/styles.css";

const cases = [
  {
    name: "Line",
    definition: LineChart,
    selector: ".orchid-charts-line",
    config: { data: { labels: ["A", "B"], datasets: [{ name: "Trend", values: [1, 2] }] } },
  },
  {
    name: "Bar",
    definition: BarChart,
    selector: ".orchid-charts-bar",
    config: { data: { labels: ["A", "B"], datasets: [{ name: "Sales", values: [1, 2] }] } },
  },
  {
    name: "Scatter",
    definition: ScatterChart,
    selector: ".orchid-charts-scatter",
    config: {
      data: {
        datasets: [
          {
            name: "Samples",
            values: [
              { x: 1, y: 2 },
              { x: 2, y: 4 },
            ],
          },
        ],
      },
    },
  },
  {
    name: "Mixed",
    definition: MixedChart,
    selector: ".orchid-charts-line",
    config: {
      data: {
        labels: ["A", "B"],
        datasets: [
          { chartType: "line", name: "Trend", values: [1, 2] },
          { chartType: "bar", name: "Sales", values: [2, 1] },
        ],
      },
    },
  },
  {
    name: "Bubble",
    definition: BubbleChart,
    selector: ".orchid-charts-bubble",
    config: {
      data: {
        datasets: [
          {
            name: "Sizes",
            values: [
              { x: 1, y: 2, r: 3 },
              { x: 2, y: 4, r: 5 },
            ],
          },
        ],
      },
    },
  },
  {
    name: "Pie",
    definition: PieChart,
    selector: ".orchid-charts-pie-slice",
    config: { data: { labels: ["A", "B"], datasets: [{ name: "Share", values: [1, 2] }] } },
  },
  {
    name: "Donut",
    definition: DonutChart,
    selector: ".orchid-charts-donut-slice",
    config: { data: { labels: ["A", "B"], datasets: [{ name: "Share", values: [1, 2] }] } },
  },
  {
    name: "Percentage",
    definition: PercentageChart,
    selector: ".orchid-charts-percentage-segment",
    config: { data: { labels: ["A", "B"], datasets: [{ name: "Share", values: [1, 2] }] } },
  },
  {
    name: "Radar",
    definition: RadarChart,
    selector: ".orchid-charts-radar",
    config: { data: { labels: ["A", "B", "C"], datasets: [{ name: "Profile", values: [1, 2, 3] }] } },
  },
  {
    name: "Polar area",
    definition: PolarAreaChart,
    selector: ".orchid-charts-polar-area",
    config: { data: { labels: ["A", "B"], datasets: [{ name: "Profile", values: [1, 2] }] } },
  },
  {
    name: "Heatmap",
    definition: HeatmapChart,
    selector: ".orchid-charts-heat-cell",
    config: { data: { points: { "2026-01-01": 2, "2026-01-02": 4 } } },
  },
  {
    name: "Timesheet",
    definition: TimesheetChart,
    selector: ".orchid-charts-timesheet-bar",
    config: {
      data: {
        tasks: [{ label: "Build", start: "2026-01-01T09:00:00Z", end: "2026-01-01T11:00:00Z" }],
      },
    },
  },
];

beforeEach(() => {
  document.body.innerHTML = '<div id="chart" style="width: 640px"><span>existing content</span></div>';
});

describe("declarative family construction", () => {
  it.each(cases)("renders $name from configuration", ({ definition, config, selector }) => {
    const chart = definition.from("#chart", config);

    expect(chart.element.classList.contains("orchid-charts-chart")).toBe(true);
    expect(chart.element.querySelector(selector)).not.toBeNull();
    expect(chart.point(0)).toBeDefined();
    chart.destroy();
  });

  it("replaces host content and keeps definitions reusable", () => {
    const first = LineChart.from("#chart", { title: "Revenue", data: { datasets: [{ values: [1, 2] }] } });
    const second = LineChart.from("#chart", { title: "Profit", data: { datasets: [{ values: [3, 4] }] } });

    expect(first.element.querySelector(".orchid-charts-title").textContent).toBe("Revenue");
    expect(second.element.querySelector(".orchid-charts-title").textContent).toBe("Profit");
    expect(document.querySelector("#chart span")).toBeNull();
    first.destroy();
    expect(second.point(0).values).toEqual([3]);
    second.destroy();
  });

  it("applies common presentation options and explicit tooltip visibility", () => {
    const selected = [];
    const chart = BarChart.from("#chart", {
      title: "Sales",
      description: "Quarterly revenue",
      ariaLabel: "Quarterly sales",
      width: 420,
      height: 260,
      colors: ["#123456"],
      legend: false,
      tooltip: false,
      valueLabels: false,
      data: { labels: ["Q1", "Q2"], datasets: [{ name: "Revenue", values: [4, 8] }] },
      onSelect: (point) => {
        selected.push(point.label);
      },
    });

    expect(chart.element.getAttribute("height")).toBe("260");
    expect(chart.element.getAttribute("viewBox").endsWith("420 260")).toBe(true);
    expect(chart.element.getAttribute("aria-label")).toBe("Quarterly sales");
    expect(chart.element.querySelector(".orchid-charts-title").textContent).toBe("Sales");
    expect(chart.element.querySelector("desc").textContent).toContain("Quarterly revenue");
    expect(chart.element.querySelector(".orchid-charts-legend")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-bar").getAttribute("fill")).toBe("#123456");
    chart.element
      .querySelector(".orchid-charts-interactive-mark")
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(selected).toEqual(["Q1"]);
    chart.destroy();
  });
});
