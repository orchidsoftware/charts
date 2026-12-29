import { beforeEach, describe, expect, it } from "vitest";

import { DonutChart, PercentageChart, PieChart, PolarAreaChart, RadarChart } from "../src/index.js";
import "../src/styles.css";

const labels = ["A", "B", "C"];
const values = [2, 3, 5];
const sectorData = {
  labels,
  datasets: [{ name: "Share", values }],
};

function paths(chart, selector) {
  return [...chart.element.querySelectorAll(selector)].map((mark) => mark.getAttribute("d"));
}

describe("declarative composition options", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="chart" style="width: 640px"></div>';
  });

  it("forwards pie sector options to fluent methods", () => {
    const chart = PieChart.from("#chart", {
      maxSlices: 2,
      startAngle: 45,
      padAngle: 5,
      cornerRadius: 8,
      legend: false,
      tooltip: false,
      data: sectorData,
    });
    const slices = paths(chart, ".orchid-charts-pie-slice");

    expect(slices).toHaveLength(2);
    expect(chart.element.querySelector(".orchid-charts-legend")).toBeNull();
    chart.destroy();
    const fluent = PieChart.make("#chart")
      .maxSlices(2)
      .startAngle(45)
      .padAngle(5)
      .cornerRadius(8)
      .legend(false)
      .tooltip(false)
      .labels(labels)
      .dataset({ name: "Share", values })
      .render();
    expect(paths(fluent, ".orchid-charts-pie-slice")).toEqual(slices);
    fluent.destroy();
  });

  it("forwards donut sector options to fluent methods", () => {
    const chart = DonutChart.from("#chart", {
      maxSlices: 2,
      startAngle: 30,
      padAngle: 4,
      cornerRadius: 6,
      data: sectorData,
    });
    const slices = paths(chart, ".orchid-charts-donut-slice");

    expect(slices).toHaveLength(2);
    chart.destroy();
    const fluent = DonutChart.make("#chart")
      .maxSlices(2)
      .startAngle(30)
      .padAngle(4)
      .cornerRadius(6)
      .labels(labels)
      .dataset({ name: "Share", values })
      .render();
    expect(paths(fluent, ".orchid-charts-donut-slice")).toEqual(slices);
    fluent.destroy();
  });

  it("forwards percentage slice limits and radius options", () => {
    const chart = PercentageChart.from("#chart", {
      maxSlices: 2,
      radius: 12,
      legend: false,
      tooltip: false,
      data: sectorData,
    });
    const segments = paths(chart, ".orchid-charts-percentage-segment");

    expect(segments).toHaveLength(2);
    chart.destroy();
    const fluent = PercentageChart.make("#chart")
      .maxSlices(2)
      .radius(12)
      .legend(false)
      .tooltip(false)
      .labels(labels)
      .dataset({ name: "Share", values })
      .render();
    expect(paths(fluent, ".orchid-charts-percentage-segment")).toEqual(segments);
    fluent.destroy();
  });

  it("forwards radar stroke width", () => {
    const chart = RadarChart.from("#chart", {
      strokeWidth: 4,
      data: {
        labels,
        datasets: [{ name: "Profile", values }],
      },
    });

    expect(chart.element.querySelector(".orchid-charts-radar").getAttribute("stroke-width")).toBe("4");
    chart.destroy();
  });

  it("forwards polar area padding and corner radius", () => {
    const chart = PolarAreaChart.from("#chart", {
      padAngle: 12,
      cornerRadius: 6,
      legend: false,
      tooltip: false,
      data: sectorData,
    });
    const sectors = paths(chart, ".orchid-charts-polar-area");

    expect(sectors).toHaveLength(3);
    chart.destroy();
    const fluent = PolarAreaChart.make("#chart")
      .padAngle(12)
      .cornerRadius(6)
      .legend(false)
      .tooltip(false)
      .labels(labels)
      .dataset({ name: "Share", values })
      .render();
    expect(paths(fluent, ".orchid-charts-polar-area")).toEqual(sectors);
    fluent.destroy();
  });
});
