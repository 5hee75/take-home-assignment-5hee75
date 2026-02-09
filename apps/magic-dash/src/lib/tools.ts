import { request } from "./request";

export type ToolsData = {
  teacherName: string;
  organizationName: string;
  teacherActive: boolean;
  tools: Array<{
    id: string;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string | null;
    teacher_tools: Array<{
      disabled: boolean | null;
      teacher_id: string | null;
    }> | null;
  }>;
};

const defaultToolsData: ToolsData = {
  teacherName: "",
  organizationName: "",
  teacherActive: true,
  tools: [],
};

export async function fetchToolsData(gradeCodes?: string[]) {
  const url = gradeCodes?.length
    ? `api/tools?grades=${encodeURIComponent(gradeCodes.join(","))}`
    : "api/tools";
  const response = await request(url);
  const data: ToolsData = response.ok
    ? await response.json()
    : defaultToolsData;
  return { response, data };
}
