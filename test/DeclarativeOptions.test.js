import { beforeEach, describe, expect, it, vi } from "vitest";

import { BarChart, BubbleChart, LineChart, MixedChart, ScatterChart } from "../src/index.js";
import "../src/styles.css";

const labels = ["A", "B"];
const lineData = {
  labels,
  datasets: [{ name: "Actual", values: [1, 2] }],
};

function tickLabels(chart) {
  return [...chart.element.querySelectorAll(".orchid-charts-value-label")].map((node) => node.textContent);
}

describe("declarative Cartesian options", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("forwards all line presentation options through fluent methods", () => {
    const formatLabel = vi.fn((label) => `L ${label}`);
    const formatValue = vi.fn((value) => `V ${value}`);
    const axisFormat = vi.fn((value) => `Y ${value}`);
    const chart = LineChart.from("#chart", {
      title: "Trend",
      description: "Monthly trend",
      ariaLabel: "Monthly trend chart",
      width: 420,
      height: 260,
      colors: ["#123456"],
      legend: false,
      tooltip: false,
      formatLabel,
      formatValue,
      axes: true,
      grid: true,
      valueLabels: true,
      frameless: false,
      yAxis: { position: "right", formatValue: axisFormat },
      smooth: false,
      dots: true,
      dotSize: 7,
      line: true,
      area: true,
      gradient: { fromOpacity: 0.2, toOpacity: 0.8 },
      strokeWidth: 4,
      data: lineData,
    });

    expect(chart.element.getAttribute("aria-label")).toBe("Monthly trend chart");
    expect(chart.element.querySelector(".orchid-charts-title").textContent).toBe("Trend");
    expect(chart.element.querySelector("desc").textContent).toContain("Monthly trend");
    expect(chart.element.querySelector(".orchid-charts-line").getAttribute("stroke-width")).toBe("4");
    expect(chart.element.querySelector(".orchid-charts-line").getAttribute("d")).not.toContain("C");
    expect(chart.element.querySelector(".orchid-charts-point").getAttribute("r")).toBe("7");
    expect(chart.element.querySelector(".orchid-charts-area")).not.toBeNull();
    expect(chart.element.querySelectorAll("linearGradient")).toHaveLength(1);
    expect(chart.element.querySelector(".orchid-charts-legend")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-x-axis")).not.toBeNull();
    expect(chart.element.querySelector(".orchid-charts-grid")).not.toBeNull();
    expect(
      Number(chart.element.querySelector(".orchid-charts-value-label").getAttribute("x")),
    ).toBeGreaterThan(200);
    expect(tickLabels(chart).some((text) => text.startsWith("Y "))).toBe(true);
    expect(formatLabel).toHaveBeenCalledWith("A", expect.anything());
    expect(formatValue).toHaveBeenCalledWith(1, expect.anything());
    expect(axisFormat).toHaveBeenCalled();
    chart.destroy();
  });

  it("honors disabled line features without enabling their marks", () => {
    const chart = LineChart.from("#chart", {
      dots: false,
      line: false,
      area: false,
      gradient: false,
      smooth: true,
      strokeWidth: 2,
      data: lineData,
    });

    expect(chart.element.querySelector(".orchid-charts-line")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-point")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-area")).toBeNull();
    expect(chart.element.querySelector("linearGradient")).toBeNull();
    chart.destroy();
  });

  it("lets explicit visibility flags override frameless presentation", () => {
    const explicit = LineChart.from("#chart", {
      frameless: true,
      axes: true,
      grid: false,
      valueLabels: true,
      data: lineData,
    });

    expect(explicit.element.querySelector(".orchid-charts-x-axis")).not.toBeNull();
    expect(explicit.element.querySelector(".orchid-charts-grid")).toBeNull();
    expect(explicit.element.querySelector(".orchid-charts-value-label")).not.toBeNull();
    explicit.destroy();
    const compact = LineChart.from("#chart", { frameless: true, data: lineData });
    expect(compact.element.querySelector(".orchid-charts-axis")).toBeNull();
    expect(compact.element.querySelector(".orchid-charts-grid")).toBeNull();
    expect(compact.element.querySelector(".orchid-charts-value-label")).toBeNull();
    expect(compact.element.querySelector(".orchid-charts-legend")).toBeNull();
    compact.destroy();
  });

  it("forwards stacked horizontal rounded bars and right axis configuration", () => {
    const axisFormat = vi.fn((value) => `Y ${value}`);
    const chart = BarChart.from("#chart", {
      axes: true,
      grid: true,
      valueLabels: true,
      horizontal: true,
      stacked: true,
      radius: 4,
      yAxis: { position: "right", formatValue: axisFormat },
      data: {
        labels: ["Total"],
        datasets: [
          { name: "Base", values: [5] },
          { name: "Cap", values: [3] },
        ],
      },
    });
    const bars = [...chart.element.querySelectorAll(".orchid-charts-bar")];

    expect(bars.map((bar) => bar.getAttribute("d").includes("Q"))).toEqual([false, true]);
    expect(chart.element.querySelector(".orchid-charts-grid-vertical")).not.toBeNull();
    expect(Number(chart.element.querySelector(".orchid-charts-y-axis").getAttribute("x1"))).toBeGreaterThan(
      200,
    );
    expect(Number(chart.element.querySelector(".orchid-charts-y-axis").getAttribute("x1"))).toBeGreaterThan(
      200,
    );
    expect(axisFormat).toHaveBeenCalled();
    chart.destroy();
  });

  it.each([
    {
      name: "scatter",
      definition: ScatterChart,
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
    {
      name: "bubble",
      definition: BubbleChart,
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
  ])("forwards point visibility and Cartesian toggles to %s charts", ({ name, definition, data }) => {
    const chart = definition.from("#chart", {
      dots: false,
      axes: false,
      grid: false,
      valueLabels: false,
      legend: false,
      tooltip: true,
      data,
    });
    const marks = [...chart.element.querySelectorAll(`.orchid-charts-${name}`)];

    expect(marks).toHaveLength(2);
    expect(marks.every((mark) => mark.getAttribute("visibility") === "hidden")).toBe(true);
    expect(chart.element.querySelectorAll(".orchid-charts-x-hit")).toHaveLength(2);
    expect(chart.element.querySelector(".orchid-charts-axis")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-grid")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-value-label")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-legend")).toBeNull();
    chart.destroy();
  });

  it("forwards mixed presentation, gradient, and typing options", () => {
    const formatLabel = vi.fn((label) => `L ${label}`);
    const formatValue = vi.fn((value) => `V ${value}`);
    const axisFormat = vi.fn((value) => `Y ${value}`);
    const chart = MixedChart.from("#chart", {
      formatLabel,
      formatValue,
      axes: true,
      grid: true,
      valueLabels: true,
      yAxis: { formatValue: axisFormat },
      gradient: true,
      tooltip: true,
      data: {
        labels,
        datasets: [
          { chartType: "line", name: "Plan", values: [1, 2] },
          { chartType: "bar", name: "Actual", values: [2, 1] },
          {
            chartType: "scatter",
            name: "Samples",
            values: [
              { x: 0, y: 1 },
              { x: 1, y: 2 },
            ],
          },
        ],
      },
    });

    expect(chart.element.querySelectorAll(".orchid-charts-line")).toHaveLength(1);
    expect(chart.element.querySelectorAll(".orchid-charts-bar")).toHaveLength(2);
    expect(chart.element.querySelectorAll(".orchid-charts-scatter")).toHaveLength(2);
    expect(chart.element.querySelector("linearGradient")).not.toBeNull();
    expect(chart.element.querySelector(".orchid-charts-area")).not.toBeNull();
    expect(formatLabel).toHaveBeenCalledWith("A", expect.anything());
    expect(formatValue).toHaveBeenCalledWith(1, expect.anything());
    expect(axisFormat).toHaveBeenCalled();
    chart.destroy();
  });
});
