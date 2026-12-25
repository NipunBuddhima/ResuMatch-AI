import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";

import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";

import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from "vitest";

import AdminRoute from "../../src/routes/AdminRoute";

type MockUser = {
  role: "user" | "admin";
  isEmailVerified: boolean;
};

const mock = vi.hoisted(() => ({
  user: null as MockUser | null,
}));

vi.mock("../../src/hooks/useAuth", () => ({
  useAuth: () => ({
    user: mock.user,
    isLoading: false,
    loading: false,
    isAuthenticated: Boolean(mock.user),
  }),
}));

function renderAdminRoute() {
  return render(
    <MemoryRouter
      initialEntries={["/dashboard/admin"]}
    >
      <Routes>
        <Route
          path="/dashboard/admin"
          element={
            <AdminRoute>
              <h1>Admin Dashboard Content</h1>
            </AdminRoute>
          }
        />

        <Route
          path="/dashboard"
          element={<h1>Regular Dashboard</h1>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AdminRoute", () => {
  beforeEach(() => {
    mock.user = null;
  });

  it("allows a verified administrator", () => {
    mock.user = {
      role: "admin",
      isEmailVerified: true,
    };

    renderAdminRoute();

    expect(
      screen.getByText("Admin Dashboard Content"),
    ).toBeInTheDocument();
  });

  it("redirects a regular user", () => {
    mock.user = {
      role: "user",
      isEmailVerified: true,
    };

    renderAdminRoute();

    expect(
      screen.getByText("Regular Dashboard"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Admin Dashboard Content"),
    ).not.toBeInTheDocument();
  });

  it("redirects an unverified administrator", () => {
    mock.user = {
      role: "admin",
      isEmailVerified: false,
    };

    renderAdminRoute();

    expect(
      screen.getByText("Regular Dashboard"),
    ).toBeInTheDocument();
  });
});