import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";

import ts from "typescript";

import { AXIS_KEYS, FAMILY_OPTIONS, TOOLTIP_KEYS } from "../src/core/ChartConfig.js";
import { CHART_HEATMAP, CHART_TIMESHEET } from "../src/support/Constants.js";
import { MARKER_KEYS, REGION_KEYS } from "../src/support/data/Annotations.js";
import { GRADIENT_KEYS } from "../src/support/data/Gradient.js";
import { HEATMAP_DATA_KEYS } from "../src/support/data/HeatmapData.js";
import {
  BUBBLE_POINT_KEYS,
  CARTESIAN_DATA_KEYS,
  DATASET_BAR_KEYS,
  DATASET_BASE_KEYS,
  DATASET_LINE_KEYS,
  POINT_KEYS,
  SERIES_DATA_KEYS,
} from "../src/support/data/SeriesData.js";
import { TIMESHEET_DATA_KEYS, TIMESHEET_TASK_KEYS } from "../src/support/data/TimesheetData.js";

const declarationFile = fileURLToPath(new URL("../src/index.d.ts", import.meta.url));
const program = ts.createProgram([declarationFile], {
  noEmit: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ES2023,
});
const checker = program.getTypeChecker();
const sourceFile = program.getSourceFile(declarationFile);
const exportedTypes = new Map(
  checker
    .getExportsOfModule(checker.getSymbolAtLocation(sourceFile))
    .map((symbol) => [symbol.getName(), symbol]),
);

function sorted(values) {
  return [...values].toSorted((left, right) => left.localeCompare(right));
}

function typeProperties(name) {
  const symbol = exportedTypes.get(name);

  assert.ok(symbol, `Missing TypeScript declaration ${name}`);
  const type = checker.getDeclaredTypeOfSymbol(symbol);

  return sorted(checker.getPropertiesOfType(type).map((property) => property.getName()));
}

function assertKeys(actual, declaration) {
  assert.deepEqual(sorted(actual), typeProperties(declaration));
}

function chartConfigName(type) {
  const pascalName = type
    .split("-")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join("");

  return `Declarative${pascalName}ChartConfig`;
}

function tooltipName(type) {
  if (type === CHART_HEATMAP) {
    return "DeclarativeHeatmapTooltipOptions";
  }

  if (type === CHART_TIMESHEET) {
    return "DeclarativeTimesheetTooltipOptions";
  }

  return "DeclarativeSeriesTooltipOptions";
}

test("keeps declarative chart options aligned with TypeScript", () => {
  for (const [type, options] of Object.entries(FAMILY_OPTIONS)) {
    assertKeys([...options, "data"], chartConfigName(type));
  }
});

test("keeps declarative callback options aligned with TypeScript", () => {
  for (const [type, keys] of Object.entries(TOOLTIP_KEYS)) {
    assertKeys(keys, tooltipName(type));
  }

  assertKeys(AXIS_KEYS, "DeclarativeAxisOptions");
  assertKeys(GRADIENT_KEYS, "DeclarativeGradientOptions");
});

test("keeps declarative dataset and point keys aligned with TypeScript", () => {
  assertKeys(DATASET_LINE_KEYS, "DeclarativeLineDatasetInput");
  assertKeys(DATASET_BAR_KEYS, "DeclarativeBarDatasetInput");
  assertKeys(DATASET_BASE_KEYS, "DeclarativeScatterDatasetInput");
  assertKeys(DATASET_BASE_KEYS, "DeclarativeBubbleDatasetInput");
  assertKeys(DATASET_BASE_KEYS, "DeclarativeNumericDatasetInput");
  assertKeys(POINT_KEYS, "Point");
  assertKeys(BUBBLE_POINT_KEYS, "BubblePoint");
});

test("keeps mixed dataset branches aligned with TypeScript", () => {
  const mixedType = checker.getDeclaredTypeOfSymbol(exportedTypes.get("DeclarativeMixedDatasetInput"));
  const expected = mixedType.types.map((branch) =>
    sorted(checker.getPropertiesOfType(branch).map((property) => property.getName())),
  );
  const actual = [
    [...DATASET_LINE_KEYS, "chartType"],
    [...DATASET_BAR_KEYS, "chartType"],
    [...DATASET_BASE_KEYS, "chartType"],
  ].map((keys) => sorted(keys));

  assert.deepEqual(
    sorted(actual.map((keys) => keys.join(","))),
    sorted(expected.map((keys) => keys.join(","))),
  );
});

test("keeps declarative data and nested keys aligned with TypeScript", () => {
  assertKeys(SERIES_DATA_KEYS, "DeclarativeSeriesData");
  assertKeys(CARTESIAN_DATA_KEYS, "DeclarativeCartesianSeriesData");
  assertKeys(MARKER_KEYS, "DeclarativeMarkerInput");
  assertKeys(REGION_KEYS, "DeclarativeRegionInput");
  assertKeys(HEATMAP_DATA_KEYS, "DeclarativeHeatmapData");
  assertKeys(TIMESHEET_DATA_KEYS, "DeclarativeTimesheetData");
  assertKeys(TIMESHEET_TASK_KEYS, "DeclarativeTimesheetTaskInput");
});
