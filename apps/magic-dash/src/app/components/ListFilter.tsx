"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Grade = {
  id: string;
  code: string;
  display_name: string;
  sort_order: number;
};

/** Parse the "grades" query param only. Path-agnostic. */
export function parseGradeCodesFromUrl(
  searchParams: URLSearchParams,
): string[] {
  const gradesParam = searchParams.get("grades");
  if (!gradesParam?.trim()) return [];
  return gradesParam
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
}

type ListFilterProps = {
  onApply?: () => void;
};

export function ListFilter({ onApply }: ListFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<string[]>(() =>
    parseGradeCodesFromUrl(searchParams),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/grades")
      .then((res) => (res.ok ? res.json() : { grades: [] }))
      .then((data: { grades: Grade[] }) => {
        setGrades(data.grades ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    setSelectedCodes(parseGradeCodesFromUrl(searchParams));
  }, [searchParams]);

  const toggle = useCallback((code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  }, []);

  const apply = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (selectedCodes.length === 0) {
      params.delete("grades");
    } else {
      params.set("grades", selectedCodes.join(","));
    }
    const query = params.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    router.replace(url);
    onApply?.();
  }, [router, pathname, searchParams, selectedCodes, onApply]);

  if (loading) {
    return <div className="p-3 text-sm text-gray-500">Loading grades…</div>;
  }

  return (
    <div className="min-w-[12rem] max-h-[32rem] overflow-y-auto p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Grade levels
      </p>
      <ul className="space-y-1.5">
        {grades.map((grade) => (
          <li key={grade.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              id={`grade-${grade.code}`}
              checked={selectedCodes.includes(grade.code)}
              onChange={() => toggle(grade.code)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <label
              htmlFor={`grade-${grade.code}`}
              className="cursor-pointer text-sm"
            >
              {grade.display_name}
            </label>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={apply}
        className="mt-3 w-full cursor-pointer rounded-full border border-black bg-black px-4 py-1.5 text-white"
      >
        Apply
      </button>
    </div>
  );
}
