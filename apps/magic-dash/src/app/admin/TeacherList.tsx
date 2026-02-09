"use client";

import { setTeacherGrades } from "@/app/admin/actions";
import { GradeEditDialog } from "@/app/components/GradeEditDialog";
import { Card, cn, SearchTextField } from "@magic-dash/ui";
import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

type Teacher = {
  id: string;
  name: string;
  active: boolean;
  organization_id: string;
  teacher_grades: Array<{ grade_id: string; grades: { code: string } | null }>;
};

type TeacherListProps = {
  teachers: Array<Teacher>;
  organizationName: string;
  filterSlot?: ReactNode;
};

export function TeacherList({ teachers, organizationName, filterSlot }: TeacherListProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [editTeacherId, setEditTeacherId] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();

  const visibleTeachers = useMemo(() => {
    if (!normalizedQuery) return teachers;

    return teachers.filter((teacher) => {
      const haystack = `${teacher.name}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, teachers]);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Organization
          </p>
          <h1 className="text-2xl font-semibold">{organizationName}</h1>
          <p className="text-sm text-gray-600">
            {teachers.length} teachers
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:min-w-[12rem]">
            <SearchTextField
              name="teacher-search"
              onSubmit={(event) => event.preventDefault()}
              controlProps={{
                value: query,
                onChange: (event) => setQuery(event.currentTarget.value),
                placeholder: "Search teachers",
              }}
            />
          </div>
          {filterSlot}
        </div>
      </div>
      <div className="mt-6 grid gap-4">
        {visibleTeachers.length === 0 ? (
          <p className="text-sm text-gray-600">
            No teachers match this search.
          </p>
        ) : (
          visibleTeachers.map((teacher) => (
            <Card
              key={teacher.id}
              className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <Card.Title>{teacher.name}</Card.Title>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditTeacherId(teacher.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-100"
                  title="Edit grade levels"
                  aria-label={`Edit grade levels for ${teacher.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold border",
                    teacher.active
                      ? "border-emerald-300 bg-emerald-100 text-emerald-700"
                      : "border-amber-300 bg-amber-100 text-amber-700"
                  )}
                >
                  {teacher.active ? "Active" : "Inactive"}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>
      {editTeacherId && (() => {
        const teacher = teachers.find((t) => t.id === editTeacherId);
        if (!teacher) return null;
        const initialCodes = (teacher.teacher_grades ?? [])
          .map((tg) => tg.grades?.code)
          .filter((c): c is string => Boolean(c));
        return (
          <GradeEditDialog
            open={true}
            onClose={() => setEditTeacherId(null)}
            title={`Edit grades for ${teacher.name}`}
            initialGradeCodes={initialCodes}
            onSave={async (gradeCodes) => {
              const result = await setTeacherGrades(teacher.id, gradeCodes);
              if ("success" in result) router.refresh();
              return result;
            }}
          />
        );
      })()}
    </div>
  );
}
