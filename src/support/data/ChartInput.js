import { CARTESIAN_TYPES, CHART_HEATMAP, CHART_TIMESHEET } from "../Constants.js";
import { isRecord } from "../Validation.js";

import { validateAnnotationKeys } from "./Annotations.js";
import { cleanInput } from "./Copy.js";
import { validateHeatmapDataKeys } from "./HeatmapData.js";
import { validateSeriesDataKeys } from "./SeriesData.js";
import { validateTimesheetDataKeys } from "./TimesheetData.js";

/**
 * Validates public keys first, then copies data with nullish fields removed.
 *
 * @param {string} type - Immutable chart family.
 * @param {unknown} data - Raw declarative or update payload.
 * @returns {object} Detached normalized-shape input ready for model validation.
 * @throws {TypeError} When root shape, collections, or public keys are unsupported.
 */
function prepareChartData(type, data) {
  validateChartDataKeys(type, data);

  return cleanInput(data);
}

/**
 * Validates raw data keys before nullish cleanup can hide unsupported fields.
 *
 * @param {string} type - Immutable chart family.
 * @param {unknown} data - Raw caller-controlled chart data.
 * @returns {void} Supported root and nested public keys pass unchanged.
 */
function validateChartDataKeys(type, data) {
  if (!isRecord(data)) {
    throw new TypeError("Chart data must be an object");
  }

  if (type === CHART_HEATMAP) {
    validateHeatmapDataKeys(data);

    return;
  }

  if (type === CHART_TIMESHEET) {
    validateTimesheetDataKeys(data);

    return;
  }

  validateSeriesDataKeys(type, data);
  if (CARTESIAN_TYPES.includes(type)) {
    validateAnnotationKeys(data);
  }
}

export { prepareChartData, validateChartDataKeys };
