import {
  CHART_AXIS_MIXED,
  CHART_BAR,
  CHART_BUBBLE,
  CHART_DONUT,
  CHART_HEATMAP,
  CHART_LINE,
  CHART_PERCENTAGE,
  CHART_PIE,
  CHART_POLAR_AREA,
  CHART_RADAR,
  CHART_SCATTER,
  CHART_TIMESHEET,
  CARTESIAN_TYPES,
} from "../support/Constants.js";
import { prepareChartData } from "../support/data/ChartInput.js";
import { cleanInput } from "../support/data/Copy.js";
import { validateGradientKeys } from "../support/data/Gradient.js";
import { validateObjectKeys } from "../support/data/InputValidation.js";
import { isRecord } from "../support/Validation.js";

const OPTION = Object.freeze({
  area: "area",
  ariaLabel: "ariaLabel",
  axes: "axes",
  colors: "colors",
  cornerRadius: "cornerRadius",
  countLabel: "countLabel",
  data: "data",
  datasets: "datasets",
  description: "description",
  dotSize: "dotSize",
  dots: "dots",
  end: "end",
  formatDate: "formatDate",
  formatDuration: "formatDuration",
  formatLabel: "formatLabel",
  formatTick: "formatTick",
  formatValue: "formatValue",
  frameless: "frameless",
  gradient: "gradient",
  grid: "grid",
  height: "height",
  horizontal: "horizontal",
  labels: "labels",
  legend: "legend",
  line: "line",
  maxSlices: "maxSlices",
  onSelect: "onSelect",
  padAngle: "padAngle",
  position: "position",
  radius: "radius",
  smooth: "smooth",
  stacked: "stacked",
  start: "start",
  startAngle: "startAngle",
  strokeWidth: "strokeWidth",
  title: "title",
  tooltip: "tooltip",
  valueLabels: "valueLabels",
  width: "width",
  yAxis: "yAxis",
});

const COMMON_OPTIONS = [
  OPTION.title,
  OPTION.description,
  OPTION.ariaLabel,
  OPTION.width,
  OPTION.height,
  OPTION.colors,
  OPTION.onSelect,
];

const SERIES_OPTIONS = [
  ...COMMON_OPTIONS,
  OPTION.legend,
  OPTION.tooltip,
  OPTION.formatLabel,
  OPTION.formatValue,
];

const CARTESIAN_OPTIONS = [
  ...SERIES_OPTIONS,
  OPTION.axes,
  OPTION.grid,
  OPTION.valueLabels,
  OPTION.frameless,
  OPTION.yAxis,
];

const LINE_OPTIONS = [
  ...CARTESIAN_OPTIONS,
  OPTION.smooth,
  OPTION.dots,
  OPTION.dotSize,
  OPTION.line,
  OPTION.area,
  OPTION.gradient,
  OPTION.strokeWidth,
];

const BAR_OPTIONS = [
  ...CARTESIAN_OPTIONS,
  OPTION.horizontal,
  OPTION.stacked,
  OPTION.radius,
];

const SCATTER_OPTIONS = [
  ...CARTESIAN_OPTIONS,
  OPTION.dots,
];

const MIXED_OPTIONS = [
  ...CARTESIAN_OPTIONS,
  OPTION.gradient,
];

const SECTOR_OPTIONS = [
  ...SERIES_OPTIONS,
  OPTION.maxSlices,
  OPTION.startAngle,
  OPTION.padAngle,
  OPTION.cornerRadius,
];

const PERCENTAGE_OPTIONS = [
  ...SERIES_OPTIONS,
  OPTION.maxSlices,
  OPTION.radius,
];

const RADAR_OPTIONS = [
  ...SERIES_OPTIONS,
  OPTION.strokeWidth,
];

const POLAR_AREA_OPTIONS = [
  ...SERIES_OPTIONS,
  OPTION.padAngle,
  OPTION.cornerRadius,
];

const HEATMAP_OPTIONS = [
  ...COMMON_OPTIONS.filter((name) => name !== OPTION.height),
  OPTION.countLabel,
  OPTION.radius,
  OPTION.tooltip,
];

const TIMESHEET_OPTIONS = [
  ...COMMON_OPTIONS,
  OPTION.radius,
  OPTION.axes,
  OPTION.grid,
  OPTION.valueLabels,
  OPTION.formatDate,
  OPTION.formatDuration,
  OPTION.formatTick,
  OPTION.tooltip,
];

const FAMILY_OPTIONS = Object.freeze({
  [CHART_LINE]: LINE_OPTIONS,
  [CHART_BAR]: BAR_OPTIONS,
  [CHART_SCATTER]: SCATTER_OPTIONS,
  [CHART_AXIS_MIXED]: MIXED_OPTIONS,
  [CHART_BUBBLE]: SCATTER_OPTIONS,
  [CHART_PIE]: SECTOR_OPTIONS,
  [CHART_DONUT]: SECTOR_OPTIONS,
  [CHART_PERCENTAGE]: PERCENTAGE_OPTIONS,
  [CHART_RADAR]: RADAR_OPTIONS,
  [CHART_POLAR_AREA]: POLAR_AREA_OPTIONS,
  [CHART_HEATMAP]: HEATMAP_OPTIONS,
  [CHART_TIMESHEET]: TIMESHEET_OPTIONS,
});

const SERIES_TOOLTIP_KEYS = [
  OPTION.formatLabel,
  OPTION.formatValue,
];

const HEATMAP_TOOLTIP_KEYS = [
  OPTION.formatDate,
  OPTION.formatValue,
];

const TIMESHEET_TOOLTIP_KEYS = [
  OPTION.formatDate,
  OPTION.formatDuration,
];

const TOOLTIP_KEYS = Object.freeze({
  [CHART_LINE]: SERIES_TOOLTIP_KEYS,
  [CHART_BAR]: SERIES_TOOLTIP_KEYS,
  [CHART_SCATTER]: SERIES_TOOLTIP_KEYS,
  [CHART_AXIS_MIXED]: SERIES_TOOLTIP_KEYS,
  [CHART_BUBBLE]: SERIES_TOOLTIP_KEYS,
  [CHART_PIE]: SERIES_TOOLTIP_KEYS,
  [CHART_DONUT]: SERIES_TOOLTIP_KEYS,
  [CHART_PERCENTAGE]: SERIES_TOOLTIP_KEYS,
  [CHART_RADAR]: SERIES_TOOLTIP_KEYS,
  [CHART_POLAR_AREA]: SERIES_TOOLTIP_KEYS,
  [CHART_HEATMAP]: HEATMAP_TOOLTIP_KEYS,
  [CHART_TIMESHEET]: TIMESHEET_TOOLTIP_KEYS,
});

const AXIS_KEYS = [
  OPTION.position,
  OPTION.formatValue,
];

/**
 * Rejects unsupported declarative keys before nullish fields are removed.
 *
 * @param {unknown} config - Caller-supplied family configuration.
 * @param {string} type - Immutable chart family.
 * @returns {void} Root and callback key sets pass unchanged.
 */
function validateConfig(config, type) {
  if (!isRecord(config)) {
    throw new TypeError("Chart config must be an object");
  }

  validateObjectKeys(
    config,
    [
      ...FAMILY_OPTIONS[type],
      OPTION.data,
    ],
    "chart config",
  );
  validateConfigCallbacks(config, type);
}

/**
 * Validates nested keys in declarative tooltip, axis, and gradient objects.
 *
 * @param {object} config - Structurally supported configuration record.
 * @param {string} type - Immutable chart family.
 * @returns {void} Recognized callback key sets pass unchanged.
 */
function validateConfigCallbacks(config, type) {
  if (isRecord(config[OPTION.tooltip])) {
    validateObjectKeys(config[OPTION.tooltip], TOOLTIP_KEYS[type], "tooltip option");
  }

  if (isRecord(config[OPTION.yAxis])) {
    validateObjectKeys(config[OPTION.yAxis], AXIS_KEYS, "yAxis option");
  }

  validateGradientKeys(config[OPTION.gradient]);
}

/**
 * Validates, detaches, and prepares a declarative configuration.
 *
 * @param {unknown} config - Caller-supplied family configuration.
 * @param {string} type - Immutable chart family.
 * @returns {{options: object, data: object}} Prepared options and data.
 */
function prepareConfig(config, type) {
  validateConfig(config, type);

  const { [OPTION.data]: data, ...rawOptions } = config;

  return {
    options: cleanInput(rawOptions),
    data: prepareChartData(type, data),
  };
}

/**
 * Applies one tooltip configuration to a family builder.
 *
 * @param {object} builder - Fresh type-specific fluent builder.
 * @param {unknown} value - Boolean visibility or callback object.
 * @param {string[]} keys - Supported callback option names.
 * @returns {void} Builder tooltip state is updated.
 */
function applyTooltip(builder, value, keys) {
  if (typeof value === "boolean") {
    builder.tooltip(value);

    return;
  }

  if (!isRecord(value)) {
    throw new TypeError("tooltip must be a boolean or an object");
  }

  builder.tooltip((scope) => {
    applyScopeOptions(scope, value, keys);
  });
}

/**
 * Applies one Y-axis configuration to a Cartesian builder.
 *
 * @param {object} builder - Fresh type-specific fluent builder.
 * @param {unknown} value - Axis callback object.
 * @returns {void} Builder axis state is updated.
 * @throws {TypeError} When the axis configuration is not a record.
 */
function applyAxis(builder, value) {
  if (!isRecord(value)) {
    throw new TypeError("yAxis must be an object");
  }

  builder.yAxis((axis) => {
    applyScopeOptions(axis, value, AXIS_KEYS);
  });
}

/**
 * Transfers configured callback-object properties onto a fluent scope.
 *
 * @param {object} scope - Tooltip or axis builder scope.
 * @param {object} values - Cleaned callback configuration record.
 * @param {string[]} keys - Supported callback option names.
 * @returns {void} Matching scope setters are invoked in declaration order.
 */
function applyScopeOptions(scope, values, keys) {
  for (const key of keys) {
    if (Object.hasOwn(values, key)) {
      scope[key](values[key]);
    }
  }
}

/**
 * Applies every provided declarative option through public fluent methods.
 *
 * @param {object} builder - Fresh type-specific fluent builder.
 * @param {string} type - Immutable chart family.
 * @param {object} values - Cleaned option record.
 * @returns {void} Builder options are updated.
 */
function applyOptions(builder, type, values) {
  const allowed = FAMILY_OPTIONS[type];

  for (const name of allowed) {
    if (!Object.hasOwn(values, name)) {
      continue;
    }

    applyOption(builder, type, {
      name,
      value: values[name],
    });
  }
}

/**
 * Applies one option while routing object callbacks to fluent scopes.
 *
 * @param {object} builder - Fresh type-specific fluent builder.
 * @param {string} type - Immutable chart family.
 * @param {{name: string, value: unknown}} entry - Configured option entry.
 * @returns {void} Builder state is updated.
 */
function applyOption(builder, type, { name, value }) {
  if (name === OPTION.tooltip) {
    applyTooltip(builder, value, TOOLTIP_KEYS[type]);

    return;
  }

  if (name === OPTION.yAxis) {
    applyAxis(builder, value);

    return;
  }

  builder[name](value);
}

/**
 * Applies optional temporal bounds only when at least one bound was supplied.
 *
 * @param {object} builder - Heatmap or timesheet builder.
 * @param {object} data - Cleaned temporal data record.
 * @returns {void} Builder bounds are updated when present.
 */
function applyTemporalRange(builder, data) {
  if (Object.hasOwn(data, OPTION.start) || Object.hasOwn(data, OPTION.end)) {
    builder.range(data[OPTION.start], data[OPTION.end]);
  }
}

/**
 * Applies optional Cartesian marker and region collections in order.
 *
 * @param {object} builder - Cartesian series builder.
 * @param {object} data - Cleaned Cartesian data record.
 * @returns {void} Builder annotations are updated.
 */
function applyAnnotations(builder, data) {
  const markers = data.markers ?? [];
  const regions = data.regions ?? [];

  for (const marker of markers) {
    builder.marker(marker);
  }

  for (const region of regions) {
    builder.region(region);
  }
}

/**
 * Applies cleaned heatmap data through public fluent methods.
 *
 * @param {object} builder - Fresh heatmap builder.
 * @param {object} data - Cleaned heatmap data record.
 * @returns {void} Builder points and optional range are updated.
 */
function applyHeatmapData(builder, data) {
  applyTemporalRange(builder, data);
  builder.points(data.points);
}

/**
 * Applies cleaned timesheet data through public fluent methods.
 *
 * @param {object} builder - Fresh timesheet builder.
 * @param {object} data - Cleaned timesheet data record.
 * @returns {void} Builder tasks and optional range are updated.
 */
function applyTimesheetData(builder, data) {
  applyTemporalRange(builder, data);

  for (const task of data.tasks) {
    builder.task(task);
  }
}

/**
 * Applies cleaned series data through public fluent methods.
 *
 * @param {object} builder - Fresh series builder.
 * @param {string} type - Immutable chart family.
 * @param {object} data - Cleaned series data record.
 * @returns {void} Builder labels, datasets, and annotations are updated.
 */
function applySeriesData(builder, type, data) {
  if (Object.hasOwn(data, OPTION.datasets) && !Array.isArray(data.datasets)) {
    throw new TypeError("Chart data requires at least one dataset");
  }

  const datasets = data.datasets ?? [];

  if (Object.hasOwn(data, OPTION.labels)) {
    builder.labels(data[OPTION.labels]);
  }

  for (const dataset of datasets) {
    builder.dataset(dataset);
  }

  if (CARTESIAN_TYPES.includes(type)) {
    applyAnnotations(builder, data);
  }
}

/**
 * Applies cleaned family-specific data through public fluent methods.
 *
 * @param {object} builder - Fresh type-specific fluent builder.
 * @param {string} type - Immutable chart family.
 * @param {object} data - Cleaned data record.
 * @returns {void} Builder data state is updated.
 */
function applyData(builder, type, data) {
  if (type === CHART_HEATMAP) {
    applyHeatmapData(builder, data);

    return;
  }

  if (type === CHART_TIMESHEET) {
    applyTimesheetData(builder, data);

    return;
  }

  applySeriesData(builder, type, data);
}

/**
 * Builds and synchronously renders a chart from declarative configuration.
 *
 * @param {object} runtime - Bound family implementation with Builder, type, and mount properties.
 * @param {string | Element} parent - CSS selector or host element.
 * @param {unknown} config - Family-specific declarative configuration object.
 * @returns {import("./Chart.js").default} Mounted chart runtime instance.
 */
function buildConfiguredChart(runtime, parent, config) {
  const prepared = prepareConfig(config, runtime.type);
  const builder = new runtime.Builder(parent, runtime.type, runtime.mount);

  applyOptions(builder, runtime.type, prepared.options);
  applyData(builder, runtime.type, prepared.data);

  return builder.render();
}

export { AXIS_KEYS, FAMILY_OPTIONS, TOOLTIP_KEYS, buildConfiguredChart };
