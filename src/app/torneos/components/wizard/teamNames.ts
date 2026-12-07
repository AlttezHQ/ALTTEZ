/** Normalizes names for duplicate matching without changing their displayed spelling. */
export const normalizeName = (value: unknown): string =>
  value ? String(value).trim().toLowerCase().replace(/[\s-]/g, "") : "";
