import { getCurrentUserProfile } from "@/lib/user";
import { setToolGrades } from "./actions";
import { vi } from "vitest";

const mockRpc = vi.fn();
const mockGetUser = vi.fn();

vi.mock("@/utils/server", () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      auth: { getUser: mockGetUser },
      rpc: mockRpc,
    }),
  ),
}));

vi.mock("@/lib/user", () => ({
  getCurrentUserProfile: vi.fn(),
}));

const mockGetCurrentUserProfile = vi.mocked(getCurrentUserProfile);

describe("setToolGrades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRpc.mockResolvedValue({ error: null });
  });

  it("returns error when user is not authenticated", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const result = await setToolGrades("tool-1", ["grade-1"]);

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

    const result = await setToolGrades("tool-1", ["grade-1"]);

    expect(result).toEqual({ error: "Admin access required" });
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns error when getCurrentUserProfile returns null role", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mockGetCurrentUserProfile.mockResolvedValue({ role: null, profile: null });

    const result = await setToolGrades("tool-1", ["grade-1"]);

    expect(result).toEqual({ error: "Admin access required" });
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("calls rpc with tool_id and grade_ids when admin", async () => {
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

    const result = await setToolGrades("tool-123", ["grade-a", "grade-b"]);

    expect(result).toEqual({ success: true });
    expect(mockRpc).toHaveBeenCalledTimes(1);
    expect(mockRpc).toHaveBeenCalledWith("set_tool_grades", {
      p_tool_id: "tool-123",
      p_grade_ids: ["grade-a", "grade-b"],
    });
  });

  it("calls rpc with empty grade_ids when admin clears all grades", async () => {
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

    const result = await setToolGrades("tool-456", []);

    expect(result).toEqual({ success: true });
    expect(mockRpc).toHaveBeenCalledWith("set_tool_grades", {
      p_tool_id: "tool-456",
      p_grade_ids: [],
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
    mockRpc.mockResolvedValue({ error: { message: "DB error" } });

    const result = await setToolGrades("tool-1", ["grade-1"]);

    expect(result).toEqual({ error: "DB error" });
  });
});
