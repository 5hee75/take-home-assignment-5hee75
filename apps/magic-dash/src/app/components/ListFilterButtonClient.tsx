"use client";

import { ListFilter } from "@/app/components/ListFilter";
import type { Grade } from "@/lib/grades";
import { Filter } from "lucide-react";
import { useState } from "react";

type ListFilterButtonClientProps = {
  grades: Grade[];
};

export function ListFilterButtonClient({ grades }: ListFilterButtonClientProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setPopoverOpen((o) => !o)}
        className="flex h-[46px] w-11 items-center justify-center rounded-md border border-black"
        aria-expanded={popoverOpen}
        aria-haspopup="true"
        title="Filter by grade"
      >
        <Filter className="h-5 w-5" />
      </button>
      {popoverOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            aria-hidden
            onClick={() => setPopoverOpen(false)}
          />
          <div className="absolute right-0 top-full z-20 mt-1 rounded-md border border-gray-200 bg-white shadow-lg">
            <ListFilter grades={grades} onApply={() => setPopoverOpen(false)} />
          </div>
        </>
      )}
    </div>
  );
}
