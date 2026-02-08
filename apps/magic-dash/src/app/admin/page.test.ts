import { redirect } from "next/navigation";
import { fetchAdminData } from "@/lib/admin";
import AdminPage from "./page";

jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}));

jest.mock("@/lib/admin", () => ({
  fetchAdminData: jest.fn(),
}));

const mockRedirect = redirect as jest.MockedFunction<typeof redirect>;
const mockFetchAdminData = fetchAdminData as jest.MockedFunction<
  typeof fetchAdminData
>;

describe("Admin page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRedirect.mockImplementation(() => {
      throw new Error("NEXT_REDIRECT");
    });
  });

  it("redirects to /tools when fetchAdminData returns 403", async () => {
    mockFetchAdminData.mockResolvedValue({
      response: { status: 403, ok: false } as Response,
      data: { organizationName: "", teachers: [] },
    });

    await expect(AdminPage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRedirect).toHaveBeenCalledWith("/tools");
  });
});
