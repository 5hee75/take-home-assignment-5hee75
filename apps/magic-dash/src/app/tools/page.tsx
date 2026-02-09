import { ListFilterButton } from "@/app/components/ListFilterButton";
import { parseGradeCodes } from "@/lib/grades";
import { fetchToolsData } from "@/lib/tools";
import { redirect } from "next/navigation";
import { ToolList } from "./ToolList";

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ grades?: string | string[] }>;
}) {
  const params = await searchParams;
  const gradeCodes = parseGradeCodes(params.grades);
  const { response, data } = await fetchToolsData(gradeCodes);

  // if (response.status === 401) redirect("/login");
  if (!response.ok) redirect("/error");

  return (
    <ToolList
      tools={data.tools ?? []}
      teacherName={data?.teacherName}
      organizationName={data?.organizationName}
      teacherActive={data?.teacherActive}
      canEditGrades={data?.canEditGrades ?? false}
      filterSlot={<ListFilterButton />}
    />
  );
}
