import { fetchGrades } from "@/lib/grades";
import { ListFilterButtonClient } from "./ListFilterButtonClient";

/**
 * Server component: fetches grades and renders the client filter button + popover.
 * Use as a slot from the page: <ToolList filterSlot={<ListFilterButton />} /> so
 * the fetch stays colocated and no grade props are passed through the tree.
 */
export async function ListFilterButton() {
  const { data } = await fetchGrades();
  const grades = data.grades ?? [];
  return <ListFilterButtonClient grades={grades} />;
}
