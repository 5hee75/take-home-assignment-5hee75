import { request } from "./request";

export type Grade = {
  id: string;
  code: string;
  display_name: string;
  sort_order: number;
};

const defaultGradesData = { grades: [] as Grade[] };

/**
 * Fetch grades from the API (server-side). Use in page/layout to hydrate ListFilter.
 * On non-OK response returns empty grades so the page can still render.
 */
export async function fetchGrades() {
  const response = await request("api/grades");
  const data = response.ok ? await response.json() : defaultGradesData;
  return { response, data: data as { grades: Grade[] } };
}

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
