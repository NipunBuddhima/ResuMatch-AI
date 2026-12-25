import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import NotificationRows from
  "../../src/components/notifications/NotificationRows";

import type { NotificationItem } from
  "../../src/types/notification.types";

const notification: NotificationItem = {
  id: "notification-1",
  type: "analysis_completed",
  title: "Resume Analysis Completed",
  message: "Your resume analysis is ready.",
  link: "/dashboard/analysis",
  readAt: null,
  createdAt: "2026-01-01T10:00:00.000Z",
};

describe("NotificationRows", () => {
  it("renders notification content", () => {
    render(
      <MemoryRouter>
        <NotificationRows
          items={[notification]}
          onRead={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("Resume Analysis Completed"),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Your resume analysis is ready.",
      ),
    ).toBeInTheDocument();
  });

  it("renders the empty state", () => {
    render(
      <MemoryRouter>
        <NotificationRows
          items={[]}
          onRead={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/no notifications/i),
    ).toBeInTheDocument();
  });

  it("calls onRead when marking a notification as read", async () => {
    const user = userEvent.setup();
    const onRead = vi.fn();

    render(
      <MemoryRouter>
        <NotificationRows
          items={[notification]}
          onRead={onRead}
        />
      </MemoryRouter>,
    );

    await user.click(
      screen.getByRole("button", {
        name: /mark as read/i,
      }),
    );

    expect(onRead).toHaveBeenCalledTimes(1);

    expect(onRead).toHaveBeenCalledWith(
      notification.id,
    );
  });

  it("calls onDelete when deleting a notification", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <MemoryRouter>
        <NotificationRows
          items={[notification]}
          onRead={vi.fn()}
          onDelete={onDelete}
        />
      </MemoryRouter>,
    );

    await user.click(
      screen.getByRole("button", {
        name: /delete/i,
      }),
    );

    expect(onDelete).toHaveBeenCalledTimes(1);

    expect(onDelete).toHaveBeenCalledWith(
      notification.id,
    );
  });
});