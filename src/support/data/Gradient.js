import { isOpacity, isRecord, unknownKey } from "../Validation.js";

import { validateNumber } from "./InputValidation.js";

const GRADIENT_KEYS = [
  "fromOpacity",
  "toOpacity",
];

/**
 * Validates gradient switches and opacity endpoints.
 *
 * @param {unknown} value - Boolean switch or endpoint record.
 * @returns {void} Supported gradient values pass unchanged.
 */
function validateGradient(value) {
  if (typeof value === "boolean") {
    return;
  }

  if (!isRecord(value)) {
    throw new TypeError("gradient must be a boolean or GradientOptions object");
  }

  validateGradientKeys(value);
  for (const endpoint of Object.values(value)) {
    validateNumber(endpoint, "gradient opacity", 0);
    if (!isOpacity(endpoint)) {
      throw new TypeError("gradient opacity must be from 0 through 1");
    }
  }
}

/**
 * Rejects unknown endpoint keys before declarative nullish cleanup runs.
 *
 * @param {unknown} value - Candidate gradient value.
 * @returns {void} Non-records and supported gradient records pass unchanged.
 */
function validateGradientKeys(value) {
  if (!isRecord(value)) {
    return;
  }

  const unknown = unknownKey(value, GRADIENT_KEYS);

  if (unknown) {
    throw new TypeError(`Unsupported gradient option: ${unknown}`);
  }
}

export { GRADIENT_KEYS, validateGradient, validateGradientKeys };
