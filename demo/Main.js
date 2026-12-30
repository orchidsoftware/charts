import { LineChart } from "../src/index.js";

import buildSize from "./BuildSize.js";
import { showExampleCode } from "./ExampleCode.js";
import {
  backgroundExamples,
  heatmapExamples,
  qualityExamples,
  showcaseExamples,
  sparkExamples,
} from "./Examples.js";
import { mountExtremeExamples } from "./ExtremeExamples.js";
import { mountLargeDataExamples } from "./LargeDataExamples.js";
import { mountTryChart } from "./TryChart.js";

function formatBundleSize(bytes) {
  return `${(bytes / 1000).toFixed(1)} kB`;
}

function varyValue(value) {
  const factor = 0.72 + Math.random() * 0.56;
  return typeof value === "number" ? value * factor : { ...value, y: value.y * factor };
}

function mountDemo() {
  mountTryChart(document.querySelector("#try"));

  const bundleSizeValue = document.querySelector("#bundle-size-value");
  const bundleSizeGzip = document.querySelector("#bundle-size-gzip");
  if (bundleSizeValue && bundleSizeGzip) {
    bundleSizeValue.textContent = formatBundleSize(buildSize.rawBytes);
    bundleSizeGzip.textContent = `(${formatBundleSize(buildSize.gzipBytes)} gzip)`;
  }

  const extremeExamples = mountExtremeExamples();
  const largeDataExamples = mountLargeDataExamples();
  const updatableCharts = [];
  const heroRevenueHost = document.querySelector("#hero-revenue");

  if (heroRevenueHost) {
    const source = {
      labels: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      datasets: [
        {
          name: "Revenue",
          color: "var(--orchid-charts-demo-blue)",
          values: [
            44,
            48,
            46,
            55,
            61,
            58,
            67,
            73,
            70,
            78,
            81,
            84.24,
          ],
        },
        {
          name: "Plan",
          color: "var(--orchid-charts-demo-coral)",
          values: [
            32,
            35,
            38,
            41,
            44,
            47,
            50,
            54,
            58,
            61,
            65,
            69,
          ],
        },
      ],
    };
    const chart = LineChart.make(heroRevenueHost)
      .labels(source.labels)
      .dataset(source.datasets[0])
      .dataset(source.datasets[1])
      .height(220)
      .legend(false)
      .dots(false)
      .gradient()
      .ariaLabel("Monthly recurring revenue and plan")
      .render();

    updatableCharts.push({ chart, source });
  }

  for (const [
    selector,
    renderExample,
  ] of showcaseExamples) {
    if (document.querySelector(selector)) {
      updatableCharts.push(renderExample());
    }
  }

  for (const examples of [
    qualityExamples,
    extremeExamples,
    backgroundExamples,
    heatmapExamples,
  ]) {
    for (const [
      selector,
      renderExample,
    ] of examples) {
      if (document.querySelector(selector)) {
        renderExample();
      }
    }
  }

  const sparks = [];
  for (const [
    selector,
    renderExample,
  ] of sparkExamples) {
    if (document.querySelector(selector)) {
      sparks.push(renderExample());
    }
  }

  showExampleCode([
    ...largeDataExamples,
    ...showcaseExamples,
    ...qualityExamples,
    ...extremeExamples,
    ...backgroundExamples,
    ...heatmapExamples,
    ...sparkExamples,
  ]);

  document.querySelector("#shuffle")?.addEventListener("click", () => {
    for (const { chart, source, onUpdate } of [
      ...updatableCharts,
      ...sparks,
    ]) {
      if (!source.datasets) {
        continue;
      }
      const updated = {
        ...source,
        datasets: source.datasets.map((dataset) => ({
          ...dataset,
          values: dataset.values.map((value) => varyValue(value)),
        })),
      };
      chart.update(updated);
      onUpdate?.(updated);
    }
  });
}

function startDemo() {
  // WebKit can execute the module before the linked CSS has loaded.
  // Chart validation needs its color variables and layout to be available.
  // Wait for local stylesheets rather than window load, which also waits for
  // third-party scripts. Window load remains a fallback for a stylesheet that
  // failed before this module ran.
  const pending = [
    ...document.querySelectorAll('link[rel="stylesheet"]'),
  ].filter((link) => !link.sheet);

  const mount = () => {
    window.removeEventListener("load", mount);
    mountDemo();
  };

  if (pending.length === 0) {
    mountDemo();
    return;
  }

  let remaining = pending.length;
  const settle = () => {
    remaining -= 1;

    if (remaining === 0) {
      mount();
    }
  };

  for (const link of pending) {
    link.addEventListener("load", settle, { once: true });
    link.addEventListener("error", settle, { once: true });
  }

  window.addEventListener("load", mount, { once: true });
}

startDemo();
