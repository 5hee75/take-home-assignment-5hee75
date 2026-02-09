import { getCurrentUserProfile } from "@/lib/user";
import { setTeacherGrades } from "./actions";
import { vi } from "vitest";

const mockRpc = vi.fn();
const mockGetUser = vi.fn();
const mockSingle = vi.fn();

vi.mock("@/utils/server", () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      auth: { getUser: mockGetUser },
      rpc: mockRpc,
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: mockSingle,
          })),
        })),
      })),
    }),
  ),
}));

vi.mock("@/lib/user", () => ({
  getCurrentUserProfile: vi.fn(),
}));

const mockGetCurrentUserProfile = vi.mocked(getCurrentUserProfile);

describe("setTeacherGrades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRpc.mockResolvedValue({ error: null });
  });

  it("returns error when user is not authenticated", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const result = await setTeacherGrades("teacher-1", ["grade-1"]);

    expect(result).toEqual({ error: "Unauthorized" });
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns error when getCurrentUserProfile returns non-admin", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mockGetCurrentUserProfile.mockResolvedValue({
      role: "teacher",
      profile: {
        id: "t1",
        name: "Teacher",
        organizationId: "org-1",
        organizationName: "Org",
      },
    });

    const result = await setTeacherGrades("teacher-1", ["grade-1"]);

    expect(result).toEqual({ error: "Admin access required" });
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns error when teacher not found or not in org", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mockGetCurrentUserProfile.mockResolvedValue({
      role: "admin",
      profile: {
        id: "a1",
        name: "Admin",
        organizationId: "org-1",
        organizationName: "Org",
      },
    });
    mockSingle.mockResolvedValue({
      data: null,
      error: { message: "Not found" },
    });

    const result = await setTeacherGrades("teacher-other", ["grade-1"]);

    expect(result).toEqual({ error: "Teacher not found or access denied" });
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns error when teacher is in different organization", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mockGetCurrentUserProfile.mockResolvedValue({
      role: "admin",
      profile: {
        id: "a1",
        name: "Admin",
        organizationId: "org-1",
        organizationName: "Org",
      },
    });
    mockSingle.mockResolvedValue({
      data: { organization_id: "org-other" },
      error: null,
    });

    const result = await setTeacherGrades("teacher-other-org", ["grade-1"]);

    expect(result).toEqual({ error: "Teacher not found or access denied" });
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("calls rpc with teacher_id and grade_codes when admin and teacher in org", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mockGetCurrentUserProfile.mockResolvedValue({
      role: "admin",
      profile: {
        id: "a1",
        name: "Admin",
        organizationId: "org-1",
        organizationName: "Org",
      },
    });
    mockSingle.mockResolvedValue({
      data: { organization_id: "org-1" },
      error: null,
    });

    const result = await setTeacherGrades("teacher-123", ["grade-a", "grade-b"]);

    expect(result).toEqual({ success: true });
    expect(mockRpc).toHaveBeenCalledTimes(1);
    expect(mockRpc).toHaveBeenCalledWith("set_teacher_grades", {
      p_teacher_id: "teacher-123",
      p_grade_codes: ["grade-a", "grade-b"],
    });
  });

  it("returns error when rpc fails", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mockGetCurrentUserProfile.mockResolvedValue({
      role: "admin",
      profile: {
        id: "a1",
        name: "Admin",
        organizationId: "org-1",
        organizationName: "Org",
      },
    });
    mockSingle.mockResolvedValue({
      data: { organization_id: "org-1" },
      error: null,
    });
    mockRpc.mockResolvedValue({ error: { message: "DB error" } });

    const result = await setTeacherGrades("teacher-1", ["grade-1"]);

    expect(result).toEqual({ error: "DB error" });
  });
});
