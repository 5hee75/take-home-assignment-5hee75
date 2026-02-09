import { request } from "./request";

export type AdminData = {
  organizationName: string;
  teachers: Array<{
    id: string;
    name: string;
    active: boolean;
    organization_id: string;
    teacher_grades: Array<{ grade_id: string; grades: { code: string } | null }>;
  }>;
};

const defaultAdminData: AdminData = {
  organizationName: "",
  teachers: [],
};

export async function fetchAdminData(gradeCodes?: string[]) {
  const url = gradeCodes?.length
    ? `api/admin?grades=${encodeURIComponent(gradeCodes.join(","))}`
    : "api/admin";
  const response = await request(url);

  const data: AdminData = response.ok
    ? await response.json()
    : defaultAdminData;
  return { response, data };
}
