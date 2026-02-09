import { redirect } from "next/navigation";
import { fetchAdminData } from "@/lib/admin";
import AdminPage from "./page";
import { vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

vi.mock("@/lib/admin", () => ({
  fetchAdminData: vi.fn(),
}));

const mockRedirect = vi.mocked(redirect);
const mockFetchAdminData = vi.mocked(fetchAdminData);

describe("Admin page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRedirect.mockImplementation(() => {
      throw new Error("NEXT_REDIRECT");
    });
  });

  it("redirects to /tools when fetchAdminData returns 403", async () => {
    mockFetchAdminData.mockResolvedValue({
      response: { status: 403, ok: false } as Response,
      data: { organizationName: "", teachers: [] },
    });

    await expect(
      AdminPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRedirect).toHaveBeenCalledWith("/tools");
  });
});
