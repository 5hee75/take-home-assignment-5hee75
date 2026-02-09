"use client";

import type { Grade } from "@/lib/grades";
import { useCallback, useEffect, useState } from "react";

type GradeEditDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  initialGradeCodes: string[];
  onSave: (gradeCodes: string[]) => Promise<{ error?: string } | { success: true }>;
};

export function GradeEditDialog({
  open,
  onClose,
  title,
  initialGradeCodes,
  onSave,
}: GradeEditDialogProps) {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedCodes(initialGradeCodes);
    setError(null);
    setLoading(true);
    fetch("/api/grades")
      .then((res) => (res.ok ? res.json() : { grades: [] }))
      .then((data: { grades: Grade[] }) => {
        setGrades(data.grades ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [open, initialGradeCodes]);

  const toggle = useCallback((code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError(null);
    const result = await onSave(selectedCodes);
    setSaving(false);
    if ("error" in result) {
      setError(result.error ?? "Failed to save");
      return;
    }
    onClose();
  }, [onSave, selectedCodes, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-edit-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-lg border border-gray-200 bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-gray-200 px-4 py-3">
          <h2 id="grade-edit-dialog-title" className="text-lg font-semibold">
            {title}
          </h2>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-4 py-3">
          {loading ? (
            <p className="text-sm text-gray-500">Loading grades…</p>
          ) : (
            <ul className="space-y-1.5">
              {grades.map((grade) => (
                <li key={grade.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`edit-grade-${grade.code}`}
                    checked={selectedCodes.includes(grade.code)}
                    onChange={() => toggle(grade.code)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <label
                    htmlFor={`edit-grade-${grade.code}`}
                    className="cursor-pointer text-sm"
                  >
                    {grade.display_name}
                  </label>
                </li>
              ))}
            </ul>
          )}
          {error && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-gray-200 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-black px-4 py-1.5 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="rounded-full border border-black bg-black px-4 py-1.5 text-sm text-white disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
