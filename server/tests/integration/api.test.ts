import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import request from "supertest";

import {
  createTestApp,
  TEST_PASSWORD,
  TEST_USERS,
} from "../helpers/testApp.js";

const ORIGIN = "http://localhost:5173";

let context: Awaited<
  ReturnType<typeof createTestApp>
>;

before(async () => {
  context = await createTestApp(ORIGIN);
});

after(async () => {
  await context?.stop();
});

async function login(email: string) {
  const agent = request.agent(context.app);

  const response = await agent
    .post("/api/auth/login")
    .set("Origin", ORIGIN)
    .send({
      email,
      password: TEST_PASSWORD,
    });

  assert.equal(
    response.status,
    200,
    JSON.stringify(response.body),
  );

  const token = response.body.data.accessToken;

  assert.equal(typeof token, "string");
  assert.ok(token.length > 0);

  return {
    agent,
    token,
    response,
  };
}

function bearer(token: string) {
  return `Bearer ${token}`;
}

// =========================================
// HEALTH CHECKS
// =========================================

test("liveness endpoint returns success", async () => {
  const response = await request(context.app).get(
    "/health/live",
  );

  assert.equal(response.status, 200);
});

test("readiness endpoint confirms database connectivity", async () => {
  const response = await request(context.app).get(
    "/health/ready",
  );

  assert.equal(response.status, 200);
});

// =========================================
// AUTHENTICATION TESTS
// =========================================

test("rejects invalid login credentials", async () => {
  const response = await request(context.app)
    .post("/api/auth/login")
    .set("Origin", ORIGIN)
    .send({
      email: TEST_USERS.userA,
      password: "WrongPassword123",
    });

  assert.equal(response.status, 401);
});

test("rejects login from an untrusted origin", async () => {
  const response = await request(context.app)
    .post("/api/auth/login")
    .set("Origin", "https://untrusted.example.com")
    .send({
      email: TEST_USERS.userA,
      password: TEST_PASSWORD,
    });

  assert.equal(response.status, 403);
});

test("valid login returns token and HttpOnly refresh cookie", async () => {
  const { response } = await login(TEST_USERS.userA);

  assert.equal(response.body.success, true);

  const cookies = String(
    response.headers["set-cookie"],
  );

  assert.match(cookies, /refreshToken=/);
  assert.match(cookies, /HttpOnly/i);
  assert.match(cookies, /SameSite=Lax/i);
});

test("protected route rejects unauthenticated requests", async () => {
  const response = await request(context.app).get(
    "/api/auth/me",
  );

  assert.equal(response.status, 401);
});

test("authenticated user can access profile", async () => {
  const { token } = await login(TEST_USERS.userA);

  const response = await request(context.app)
    .get("/api/auth/me")
    .set("Authorization", bearer(token));

  assert.equal(response.status, 200);

  assert.equal(response.body.success, true);
});

test("refresh token is rotated and old token is rejected", async () => {
  const { agent, response } = await login(
    TEST_USERS.userA,
  );

  const oldCookie = String(
    response.headers["set-cookie"],
  )
    .split(";")[0];

  const refreshed = await agent
    .post("/api/auth/refresh")
    .set("Origin", ORIGIN);

  assert.equal(refreshed.status, 200);

  assert.equal(
    typeof refreshed.body.data.accessToken,
    "string",
  );

  const newCookie = String(
    refreshed.headers["set-cookie"],
  ).split(";")[0];

  assert.notEqual(oldCookie, newCookie);

  const replay = await request(context.app)
    .post("/api/auth/refresh")
    .set("Origin", ORIGIN)
    .set("Cookie", oldCookie);

  assert.equal(replay.status, 401);
});

test("logout invalidates the user's session", async () => {
  const { agent, token } = await login(
    TEST_USERS.userA,
  );

  const logoutResponse = await agent
    .post("/api/auth/logout")
    .set("Origin", ORIGIN)
    .set("Authorization", bearer(token));

  assert.ok(
    [200, 204].includes(logoutResponse.status),
  );

  const response = await request(context.app)
    .get("/api/auth/me")
    .set("Authorization", bearer(token));

  assert.equal(response.status, 401);
});

// =========================================
// PDF UPLOAD SECURITY
// =========================================

test("resume upload rejects unauthenticated users", async () => {
  const response = await request(context.app)
    .post("/api/resumes/upload")
    .attach(
      "resume",
      Buffer.from("%PDF-1.4"),
      {
        filename: "test.pdf",
        contentType: "application/pdf",
      },
    );

  assert.equal(response.status, 401);
});

test("resume upload rejects a fake PDF", async () => {
  const { token } = await login(TEST_USERS.userA);

  const response = await request(context.app)
    .post("/api/resumes/upload")
    .set("Authorization", bearer(token))
    .attach(
      "resume",
      Buffer.from("This is not a PDF"),
      {
        filename: "fake.pdf",
        contentType: "application/pdf",
      },
    );

  assert.ok(
    [400, 415].includes(response.status),
    JSON.stringify(response.body),
  );
});

// =========================================
// NOTIFICATION AUTHORIZATION
// =========================================

test("users can only access their own notifications", async () => {
  const { token } = await login(TEST_USERS.userA);

  const notificationA = await context.Notification.create({
    userId: context.ids.userA,
    type: "analysis_completed",
    title: "User A Analysis",
    message: "Your test analysis is complete.",
    link: "/dashboard/analysis",
    eventKey: "test-analysis-user-a",
  });

  const notificationB = await context.Notification.create({
    userId: context.ids.userB,
    type: "analysis_completed",
    title: "User B Analysis",
    message: "Private notification for user B.",
    link: "/dashboard/analysis",
    eventKey: "test-analysis-user-b",
  });

  const list = await request(context.app)
    .get("/api/notifications")
    .set("Authorization", bearer(token));

  assert.equal(list.status, 200);

  const payload = JSON.stringify(list.body);

  assert.ok(
    payload.includes(notificationA._id.toString()),
  );

  assert.ok(
    !payload.includes(notificationB._id.toString()),
  );

  const readOwn = await request(context.app)
    .patch(
      `/api/notifications/${notificationA._id}/read`,
    )
    .set("Authorization", bearer(token));

  assert.equal(readOwn.status, 200);

  const readOther = await request(context.app)
    .patch(
      `/api/notifications/${notificationB._id}/read`,
    )
    .set("Authorization", bearer(token));

  assert.equal(readOther.status, 404);

  const deleteOther = await request(context.app)
    .delete(
      `/api/notifications/${notificationB._id}`,
    )
    .set("Authorization", bearer(token));

  assert.equal(deleteOther.status, 404);

  const markAll = await request(context.app)
    .patch("/api/notifications/read-all")
    .set("Authorization", bearer(token));

  assert.equal(markAll.status, 200);

  const savedA =
    await context.Notification.findById(
      notificationA._id,
    );

  const savedB =
    await context.Notification.findById(
      notificationB._id,
    );

  assert.ok(savedA?.readAt);

  assert.ok(savedB);

  assert.equal(savedB.readAt, null);
});

// =========================================
// ADMIN RBAC TESTS
// =========================================

test("regular users cannot access admin dashboard", async () => {
  const { token } = await login(TEST_USERS.userA);

  const response = await request(context.app)
    .get("/api/admin/dashboard")
    .set("Authorization", bearer(token));

  assert.equal(response.status, 403);
});

test("administrator can access users and audit logs", async () => {
  const { token } = await login(TEST_USERS.admin);

  const dashboard = await request(context.app)
    .get("/api/admin/dashboard")
    .set("Authorization", bearer(token));

  assert.equal(dashboard.status, 200);

  const users = await request(context.app)
    .get("/api/admin/users")
    .set("Authorization", bearer(token));

  assert.equal(users.status, 200);

  const auditLogs = await request(context.app)
    .get("/api/admin/audit-logs")
    .set("Authorization", bearer(token));

  assert.equal(auditLogs.status, 200);
});

// =========================================
// USER SUSPENSION AND SESSION REVOCATION
// =========================================

test("admin suspension revokes access and creates audit log", async () => {
  const admin = await login(TEST_USERS.admin);
  const user = await login(TEST_USERS.userB);

  const endpoint =
    `/api/admin/users/${context.ids.userB}/status`;

  try {
    const suspended = await request(context.app)
      .put(endpoint)
      .set("Authorization", bearer(admin.token))
      .send({
        isActive: false,
      });

    assert.equal(
      suspended.status,
      200,
      JSON.stringify(suspended.body),
    );

    const savedUser = await context.User.findById(
      context.ids.userB,
    );

    assert.equal(savedUser?.isActive, false);

    const oldAccess = await request(context.app)
      .get("/api/auth/me")
      .set("Authorization", bearer(user.token));

    assert.ok(
      [401, 403].includes(oldAccess.status),
    );

    const oldRefresh = await user.agent
      .post("/api/auth/refresh")
      .set("Origin", ORIGIN);

    assert.ok(
      [401, 403].includes(oldRefresh.status),
    );

    const blockedLogin = await request(context.app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({
        email: TEST_USERS.userB,
        password: TEST_PASSWORD,
      });

    assert.equal(blockedLogin.status, 403);

    const auditLog =
      await context.AdminAuditLog.findOne({
        action: "USER_SUSPENDED",
        targetUserId: context.ids.userB,
      });

    assert.ok(auditLog);
  } finally {
    const reactivated = await request(context.app)
      .put(endpoint)
      .set("Authorization", bearer(admin.token))
      .send({
        isActive: true,
      });

    assert.equal(reactivated.status, 200);
  }

  const restoredUser = await login(TEST_USERS.userB);

  assert.ok(restoredUser.token);
});