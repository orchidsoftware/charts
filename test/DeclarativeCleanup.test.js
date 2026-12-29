import { beforeEach, describe, expect, it, vi } from "vitest";

import { HeatmapChart, LineChart, TimesheetChart } from "../src/index.js";
import "../src/styles.css";

const lineData = {
  labels: ["A"],
  datasets: [{ name: "Actual", values: [1] }],
};

function render(definition, config) {
  const chart = definition.from("#chart", config);
  const svg = chart.toSvg().replaceAll(/orchid-charts-gradient-\d+/g, "orchid-charts-gradient-ID");

  chart.destroy();

  return svg;
}

describe("declarative nullish cleanup", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("treats null and undefined root options as omitted", () => {
    const minimal = { data: lineData };
    const withNulls = {
      title: null,
      description: undefined,
      ariaLabel: null,
      width: null,
      height: null,
      colors: null,
      onSelect: null,
      legend: null,
      tooltip: null,
      formatLabel: null,
      formatValue: null,
      axes: null,
      grid: null,
      valueLabels: null,
      frameless: null,
      yAxis: null,
      smooth: null,
      dots: null,
      dotSize: null,
      line: null,
      area: null,
      gradient: null,
      strokeWidth: null,
      data: {
        labels: ["A"],
        datasets: [
          {
            name: "Actual",
            color: null,
            formatValue: null,
            opacity: null,
            smooth: null,
            dots: null,
            dotSize: null,
            line: null,
            area: null,
            gradient: null,
            strokeWidth: null,
            values: [1],
          },
        ],
        markers: null,
        regions: null,
      },
    };

    expect(render(LineChart, withNulls)).toBe(render(LineChart, minimal));
  });

  it("omits null optional gradient and annotation fields", () => {
    const lineBaseline = render(LineChart, {
      gradient: { fromOpacity: 0.2 },
      data: {
        ...lineData,
        markers: [{ label: "M", value: 1 }],
        regions: [{ label: "R", range: [0, 1] }],
      },
    });
    const lineNulled = render(LineChart, {
      gradient: { fromOpacity: 0.2, toOpacity: null },
      data: {
        ...lineData,
        markers: [{ label: "M", value: 1, color: null, lineStyle: null, dash: null, formatLabel: null }],
        regions: [{ label: "R", range: [0, 1], color: null, opacity: null, formatLabel: null }],
      },
    });

    expect(lineNulled).toBe(lineBaseline);
  });

  it("omits null optional timesheet and heatmap fields", () => {
    const timesheetBaseline = render(TimesheetChart, {
      tooltip: { formatDate: (date) => date.getUTCDate().toString() },
      data: { tasks: [{ label: "A", start: "2026-01-01", end: "2026-01-02" }] },
    });
    const timesheetNulled = render(TimesheetChart, {
      formatDate: null,
      formatDuration: null,
      formatTick: null,
      radius: null,
      axes: null,
      grid: null,
      valueLabels: null,
      tooltip: { formatDate: (date) => date.getUTCDate().toString() },
      data: {
        start: null,
        end: undefined,
        tasks: [{ label: "A", group: null, color: null, start: "2026-01-01", end: "2026-01-02" }],
      },
    });

    expect(timesheetNulled).toBe(timesheetBaseline);

    const heatmapBaseline = render(HeatmapChart, {
      radius: 2,
      data: { points: { "2026-01-01": 1 } },
    });
    const heatmapNulled = render(HeatmapChart, {
      title: null,
      description: null,
      ariaLabel: null,
      width: null,
      height: null,
      colors: null,
      onSelect: null,
      countLabel: null,
      radius: 2,
      tooltip: null,
      data: {
        start: null,
        end: null,
        points: { "2026-01-01": 1, "2026-01-02": null, "2026-01-03": undefined },
      },
    });

    expect(heatmapNulled).toBe(heatmapBaseline);
  });

  it("retains formatter references and leaves caller inputs untouched", () => {
    const formatLabel = vi.fn((label) => `L ${label}`);
    const formatValue = vi.fn((value) => `V ${value}`);
    const config = {
      title: null,
      tooltip: null,
      yAxis: null,
      gradient: null,
      formatLabel,
      data: {
        ...lineData,
        markers: null,
        datasets: [
          {
            ...lineData.datasets[0],
            color: null,
            formatValue,
            gradient: null,
          },
        ],
      },
    };
    const dataset = config.data.datasets[0];
    const snapshot = {
      title: config.title,
      tooltip: config.tooltip,
      yAxis: config.yAxis,
      gradient: config.gradient,
      rootKeys: Object.keys(config),
      dataKeys: Object.keys(config.data),
      datasetKeys: Object.keys(dataset),
      values: [...dataset.values],
    };

    const chart = LineChart.from("#chart", config);

    expect(formatLabel).toHaveBeenCalledWith("A", expect.anything());
    expect(formatValue).toHaveBeenCalledWith(1, expect.anything());
    expect({
      title: config.title,
      tooltip: config.tooltip,
      yAxis: config.yAxis,
      gradient: config.gradient,
      rootKeys: Object.keys(config),
      dataKeys: Object.keys(config.data),
      datasetKeys: Object.keys(dataset),
      values: [...dataset.values],
    }).toEqual(snapshot);
    expect(config.formatLabel).toBe(formatLabel);
    expect(dataset.formatValue).toBe(formatValue);
    expect(Object.hasOwn(dataset, "color")).toBe(true);
    chart.destroy();
  });
});

describe("declarative updates clean optional null fields", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("renders the same scene when nullable update fields are present", () => {
    const chart = LineChart.from("#chart", { data: lineData });
    const before = chart.toSvg();
    const update = {
      labels: ["A"],
      datasets: [
        {
          name: "Actual",
          color: null,
          opacity: null,
          formatValue: null,
          gradient: null,
          values: [1],
        },
      ],
      markers: null,
      regions: undefined,
    };

    chart.update(update);

    expect(chart.toSvg()).toBe(before);
    expect(update.datasets[0].color).toBeNull();
    chart.destroy();
  });

  it("accepts null map entries in heatmap updates", () => {
    const heatmap = HeatmapChart.from("#chart", { data: { points: { "2026-01-01": 1 } } });
    const before = heatmap.toSvg();

    heatmap.update({ points: { "2026-01-01": 1, "2026-01-02": null }, start: null, end: null });

    expect(heatmap.toSvg()).toBe(before);
    heatmap.destroy();
  });
});
