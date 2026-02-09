import { UserProvider } from "@/app/contexts/UserContext";
import { render, screen } from "@testing-library/react";
import { AppHeader } from "./AppHeader";

function renderWithUser(initialUser: Parameters<typeof UserProvider>[0]["initialUser"]) {
  return render(
    <UserProvider initialUser={initialUser}>
      <AppHeader />
    </UserProvider>,
  );
}

describe("AppHeader", () => {
  it("shows only Tools when role is null (default / unknown)", () => {
    renderWithUser(null);
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tools" })).toBeInTheDocument();
  });

  it("shows the Admin link when role is admin", () => {
    renderWithUser({
      user: { id: "id", email: "admin@test.edu" },
      role: "admin",
      profile: {
        id: "admin-1",
        name: "Admin User",
        organizationId: "org-1",
        organizationName: "Test Org",
      },
    });
    expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
  });

  it("hides the Admin link when role is teacher", () => {
    renderWithUser({
      user: { id: "id", email: "teacher@test.edu" },
      role: "teacher",
      profile: {
        id: "teacher-1",
        name: "Teacher User",
        organizationId: "org-1",
        organizationName: "Test Org",
        active: true,
      },
    });
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tools" })).toBeInTheDocument();
  });
});
