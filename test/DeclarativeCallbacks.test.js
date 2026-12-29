import { beforeEach, describe, expect, it, vi } from "vitest";

import { HeatmapChart, LineChart, TimesheetChart } from "../src/index.js";
import "../src/styles.css";

const tooltipFor = (chart) => chart.element.parentElement.querySelector(".orchid-charts-tooltip");

function hover(chart) {
  const hit = chart.element.querySelector(".orchid-charts-x-hit");

  hit.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true }));

  return tooltipFor(chart);
}

describe("declarative callback objects", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("configures series tooltip formatters through a tooltip object", () => {
    const tooltip = hover(
      LineChart.from("#chart", {
        tooltip: { formatLabel: (label) => `Series ${label}`, formatValue: (value) => `${value} pts` },
        data: { labels: ["A", "B"], datasets: [{ name: "Actual", values: [10, 20] }] },
      }),
    );

    expect(tooltip.hidden).toBe(false);
    expect(tooltip.textContent).toContain("Series A");
    expect(tooltip.textContent).toContain("10 pts");
  });

  it("keeps omitted tooltip formatter keys at their fluent defaults", () => {
    const tooltip = hover(
      LineChart.from("#chart", {
        tooltip: { formatValue: (value) => `${value} pts` },
        data: { labels: ["A", "B"], datasets: [{ name: "Actual", values: [10, 20] }] },
      }),
    );

    expect(tooltip.textContent).toContain("A");
    expect(tooltip.textContent).toContain("10 pts");
  });

  it("enables default tooltip presentation for an empty callback object", () => {
    const chart = LineChart.from("#chart", {
      tooltip: {},
      data: { labels: ["A", "B"], datasets: [{ name: "Actual", values: [10, 20] }] },
    });

    expect(hover(chart).hidden).toBe(false);
    chart.destroy();
  });

  it("accepts an empty yAxis object without changing default axis placement", () => {
    const chart = LineChart.from("#chart", {
      yAxis: {},
      valueLabels: true,
      data: { labels: ["A", "B"], datasets: [{ name: "Actual", values: [10, 20] }] },
    });

    expect(chart.element.querySelector(".orchid-charts-value-label").getAttribute("text-anchor")).toBe("end");
    chart.destroy();
  });

  it("configures heatmap tooltip date and value formatters", () => {
    const formatDate = vi.fn((date) => `Day ${date.getUTCDate()}`);
    const formatValue = vi.fn((value, context) => `${value} hits in ${context.label}`);
    const chart = HeatmapChart.from("#chart", {
      tooltip: { formatDate, formatValue },
      data: { points: { "2026-01-02": 3 } },
    });
    const cell = chart.element.querySelector(".orchid-charts-heat-cell");

    expect(cell.dataset.tooltip).toBe("Day 2: 3 hits in 2026-01-02");
    expect(formatDate).toHaveBeenCalledWith(expect.any(Date));
    expect(formatValue).toHaveBeenCalledWith(3, expect.objectContaining({ label: "2026-01-02" }));
    chart.destroy();
  });

  it("configures timesheet tooltip date and duration formatters", () => {
    const formatDate = vi.fn((date) => `Day ${date.getUTCDate()}`);
    const formatDuration = vi.fn((milliseconds) => `${milliseconds / 3_600_000} hours`);
    const chart = TimesheetChart.from("#chart", {
      tooltip: { formatDate, formatDuration },
      data: {
        tasks: [
          {
            label: "Review",
            start: "2026-09-01T00:00:00Z",
            end: "2026-09-02T00:00:00Z",
            group: "Design",
          },
        ],
      },
    });

    expect(chart.element.querySelector(".orchid-charts-timesheet-hit").dataset.tooltip).toBe(
      "Review: Day 1 – Day 2, 24 hours, Design",
    );
    expect(formatDate).toHaveBeenCalledTimes(2);
    expect(formatDuration).toHaveBeenCalledWith(86_400_000);
    chart.destroy();
  });
});
