"use client";

import { setToolGrades } from "@/app/tools/actions";
import { GradeEditDialog } from "@/app/components/GradeEditDialog";
import type { ToolsData } from "@/lib/tools";
import { Card, SearchTextField } from "@magic-dash/ui";
import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

type ToolListProps = {
  tools: ToolsData["tools"];
  teacherName: string;
  organizationName: string;
  teacherActive: boolean;
  canEditGrades: boolean;
  filterSlot?: ReactNode;
};

export function ToolList({
  tools,
  teacherName,
  organizationName,
  teacherActive,
  canEditGrades,
  filterSlot,
}: ToolListProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [editToolId, setEditToolId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleTools = useMemo(() => {
    if (!normalizedQuery) return tools;

    return tools.filter((tool) => {
      const haystack = `${tool.name} ${tool.description ?? ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, tools]);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {organizationName}
          </p>
          <h1 className="text-2xl font-semibold">Tools for {teacherName}</h1>
          <p className="text-sm text-gray-600">
            {tools.length} tools assigned
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:min-w-[12rem]">
            <SearchTextField
              name="tool-search"
              onSubmit={(event) => event.preventDefault()}
              controlProps={{
                value: query,
                onChange: (event) => setQuery(event.currentTarget.value),
                placeholder: "Search tools",
              }}
            />
          </div>
          {filterSlot}
        </div>
      </div>
      {!teacherActive && (
        <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This teacher account is currently inactive. Access to tools may be limited.
        </div>
      )}
      <div className="mt-6 grid gap-4">
        {visibleTools.length === 0 ? (
          <p className="text-sm text-gray-600">
            No tools match this search.
          </p>
        ) : (
          visibleTools.map((tool) => (
            <Card key={tool.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <Card.Title>{tool.name}</Card.Title>
                  <Card.Subtitle>{tool.description ?? "No description yet."}</Card.Subtitle>
                </div>
                {canEditGrades && (
                  <button
                    type="button"
                    onClick={() => setEditToolId(tool.id)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-100"
                    title="Edit grade levels"
                    aria-label={`Edit grade levels for ${tool.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
      {editToolId && (() => {
        const tool = tools.find((t) => t.id === editToolId);
        if (!tool) return null;
        const initialCodes = (tool.tool_grades ?? [])
          .map((tg) => tg.grades?.code)
          .filter((c): c is string => Boolean(c));
        return (
          <GradeEditDialog
            open={true}
            onClose={() => setEditToolId(null)}
            title={`Edit grades for ${tool.name}`}
            initialGradeCodes={initialCodes}
            onSave={async (gradeCodes) => {
              const result = await setToolGrades(tool.id, gradeCodes);
              if ("success" in result) router.refresh();
              return result;
            }}
          />
        );
      })()}
    </div>
  );
}
