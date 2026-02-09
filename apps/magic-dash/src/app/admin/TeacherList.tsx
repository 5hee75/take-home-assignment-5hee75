"use client";

import { Card, cn, SearchTextField } from "@magic-dash/ui";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

type Teacher = {
  id: string;
  name: string;
  active: boolean;
  organization_id: string;
};

type TeacherListProps = {
  teachers: Array<Teacher>;
  organizationName: string;
  filterSlot?: ReactNode;
};

export function TeacherList({ teachers, organizationName, filterSlot }: TeacherListProps) {
  const [query, setQuery] = useState("");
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
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
