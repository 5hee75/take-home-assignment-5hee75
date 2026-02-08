import { render, screen } from "@testing-library/react";
import { AppHeader } from "./AppHeader";

describe("AppHeader", () => {
  it("shows the Admin link by default", () => {
    render(<AppHeader />);
    expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
  });

  it("shows the Admin link when role is admin", () => {
    render(<AppHeader role="admin" />);
    expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
  });

  it("hides the Admin link when role is teacher", () => {
    render(<AppHeader role="teacher" />);
    expect(
      screen.queryByRole("link", { name: "Admin" }),
    ).not.toBeInTheDocument();
  });
});
