import { ListFilterButton } from "@/app/components/ListFilterButton";
import { fetchAdminData } from "@/lib/admin";
import { parseGradeCodes } from "@/lib/grades";
import { redirect } from "next/navigation";
import { TeacherList } from "./TeacherList";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ grades?: string | string[] }>;
}) {
  const params = await searchParams;
  const gradeCodes = parseGradeCodes(params.grades);
  const { response, data } = await fetchAdminData(gradeCodes);

  // if (response.status === 401) redirect("/login");
  // if (response.status === 403) redirect("/tools");

  if (!response.ok) redirect("/error");

  return (
    <TeacherList
      teachers={data?.teachers ?? []}
      organizationName={data?.organizationName}
      filterSlot={<ListFilterButton />}
    />
  );
}
