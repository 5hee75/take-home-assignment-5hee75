/**
 * Parse the "grades" query param (string or string[]) into a normalized array of grade codes.
 * Path-agnostic; use for page searchParams or anywhere you have the raw param value.
 */
export function parseGradeCodes(
  gradesParam: string | string[] | null | undefined,
): string[] {
  if (gradesParam == null) return [];
  const raw = Array.isArray(gradesParam) ? gradesParam.join(",") : gradesParam;
  if (!raw.trim()) return [];
  return raw
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
}
