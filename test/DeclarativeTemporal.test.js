import { beforeEach, describe, expect, it } from "vitest";

import { HeatmapChart, TimesheetChart } from "../src/index.js";
import "../src/styles.css";

const tooltipFor = (chart) => chart.element.parentElement.querySelector(".orchid-charts-tooltip");
const formatTick = (date) => `T${date.getUTCDate()}`;
const formatDate = (date) => `D${date.getUTCDate()}`;
const formatDuration = (milliseconds) => `${milliseconds / 3_600_000} hours`;

function tasks() {
  return [
    {
      label: "Review",
      start: "2026-09-01T00:00:00Z",
      end: "2026-09-02T00:00:00Z",
      group: "Design",
    },
    { label: "Build", start: "2026-09-02T00:00:00Z", end: "2026-09-03T00:00:00Z" },
  ];
}

describe("declarative temporal options", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("forwards heatmap presentation, count, radius, and tooltip options", () => {
    const chart = HeatmapChart.from("#chart", {
      title: "Activity",
      description: "Daily event totals",
      ariaLabel: "Daily activity heatmap",
      width: 420,
      colors: ["#112233", "#556677"],
      countLabel: "events",
      radius: 4,
      tooltip: true,
      data: {
        start: "2026-01-01",
        end: "2026-01-02",
        points: { "2026-01-01": 2, "2026-01-02": 5 },
      },
    });
    const cells = [...chart.element.querySelectorAll(".orchid-charts-heat-cell")];

    expect(chart.element.getAttribute("aria-label")).toBe("Daily activity heatmap");
    expect(chart.element.querySelector(".orchid-charts-title").textContent).toBe("Activity");
    expect(chart.element.querySelector("desc").textContent).toContain("Daily event totals");
    expect(cells).toHaveLength(2);
    expect(cells[0].getAttribute("rx")).toBe("4");
    expect(cells.map((cell) => cell.getAttribute("fill"))).toEqual(["#112233", "#556677"]);
    expect(cells[0].dataset.tooltip).toBe("2026-01-01: 2 events");
    cells[0].focus();
    expect(tooltipFor(chart).hidden).toBe(false);
    chart.destroy();
  });

  it("forwards timesheet formatting, layout, radius, and color options", () => {
    const chart = TimesheetChart.from("#chart", {
      title: "Plan",
      description: "Sprint schedule",
      ariaLabel: "Sprint timesheet",
      width: 420,
      colors: ["#123456"],
      radius: 0,
      axes: true,
      grid: true,
      valueLabels: true,
      formatTick,
      formatDate,
      formatDuration,
      tooltip: true,
      data: {
        start: "2026-09-01T00:00:00Z",
        end: "2026-09-04T00:00:00Z",
        tasks: tasks(),
      },
    });
    const bars = [...chart.element.querySelectorAll(".orchid-charts-timesheet-bar")];
    const firstHit = chart.element.querySelector(".orchid-charts-timesheet-hit");

    expect(chart.element.getAttribute("aria-label")).toBe("Sprint timesheet");
    expect(chart.element.querySelector(".orchid-charts-title").textContent).toBe("Plan");
    expect(chart.element.querySelector("desc").textContent).toContain("Sprint schedule");
    expect(bars).toHaveLength(2);
    expect(bars.every((bar) => bar.getAttribute("rx") === "0")).toBe(true);
    expect(bars.every((bar) => bar.getAttribute("fill") === "#123456")).toBe(true);
    expect(chart.element.querySelector(".orchid-charts-x-axis")).not.toBeNull();
    expect(chart.element.querySelector(".orchid-charts-grid-vertical")).not.toBeNull();
    expect(chart.element.querySelector(".orchid-charts-grid-horizontal")).not.toBeNull();
    expect(chart.element.querySelector(".orchid-charts-timesheet-tick").textContent).toBe("T1");
    expect(chart.element.querySelector(".orchid-charts-timesheet-task-label").textContent).toBe("Review");
    expect(firstHit.dataset.tooltip).toBe("Review: D1 – D2, 24 hours, Design");
    chart.destroy();
  });

  it("hides disabled timesheet chrome and suppresses tooltip display", () => {
    const chart = TimesheetChart.from("#chart", {
      axes: false,
      grid: false,
      valueLabels: false,
      tooltip: false,
      radius: 2,
      data: {
        start: "2026-09-01T00:00:00Z",
        end: "2026-09-04T00:00:00Z",
        tasks: tasks(),
      },
    });
    const hit = chart.element.querySelector(".orchid-charts-timesheet-hit");

    expect(chart.element.querySelector(".orchid-charts-axis")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-grid")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-timesheet-tick")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-timesheet-task-label")).toBeNull();
    expect(chart.element.querySelector(".orchid-charts-timesheet-bar").getAttribute("rx")).toBe("2");
    hit.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true }));
    expect(tooltipFor(chart).hidden).toBe(true);
    chart.destroy();
  });
});
