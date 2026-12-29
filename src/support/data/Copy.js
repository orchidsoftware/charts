/**
 * Copies caller-owned authoring data while retaining formatter callbacks by reference.
 *
 * @param {unknown} value - Value crossing the fluent authoring boundary.
 * @returns {unknown} Independent arrays, records, and dates suitable for builder state.
 */
function copyInput(value) {
  if (value instanceof Date) {
    return new Date(value.valueOf());
  }

  if (Array.isArray(value)) {
    return value.map((item) => copyInput(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(
        ([
          key,
          item,
        ]) => [
          key,
          copyInput(item),
        ],
      ),
    );
  }

  return value;
}

/**
 * Copies caller-owned input while omitting absent record fields.
 *
 * Null and undefined object properties are treated as absent, while array
 * positions and root values are preserved for normal validation.
 *
 * @param {unknown} value - Declarative config or update payload.
 * @returns {unknown} Independent copy without nullish record properties.
 */
function cleanInput(value) {
  if (value instanceof Date) {
    return new Date(value.valueOf());
  }

  if (Array.isArray(value)) {
    return value.map((item) => cleanInput(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(
          ([
            ,
            item,
          ]) => item !== null && item !== undefined,
        )
        .map(
          ([
            key,
            item,
          ]) => [
            key,
            cleanInput(item),
          ],
        ),
    );
  }

  return value;
}

export { cleanInput, copyInput };
