import {
  test,
  expect,
  type Page,
} from "@playwright/test";

const TEST_EMAIL = "test-user-a@example.com";
const TEST_PASSWORD = "TestPassword@123";

const ALLOWED_ORIGINS = new Set([
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5051",
]);

test.beforeEach(async ({ context }) => {
  // Prevent tests from sending requests
  // to a real backend or external service.

  await context.route("**/*", async (route) => {
    const url = new URL(
      route.request().url(),
    );

    if (!ALLOWED_ORIGINS.has(url.origin)) {
      await route.abort("blockedbyclient");
      return;
    }

    await route.continue();
  });
});

async function fillLoginForm(
  page: Page,
  email: string,
  password: string,
) {
  await page.locator(
    'input[type="email"]',
  ).fill(email);

  await page.locator(
    'input[type="password"]',
  ).fill(password);
}

async function submitLogin(page: Page) {
  await page.getByRole("button", {
    name: /log\s*in|sign\s*in/i,
  }).click();
}

// =========================================
// PROTECTED ROUTE TEST
// =========================================

test("unauthenticated user is redirected to login", async ({
  page,
}) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(
    /\/login(?:[/?#]|$)/,
  );
});

// =========================================
// SUCCESSFUL LOGIN TEST
// =========================================

test("user can log in and access dashboard", async ({
  page,
}) => {
  await page.goto("/login");

  await fillLoginForm(
    page,
    TEST_EMAIL,
    TEST_PASSWORD,
  );

  await submitLogin(page);

  await expect(page).toHaveURL(
    /\/dashboard\/?$/,
  );

  await expect(
    page.getByRole("heading", {
      name: /welcome back/i,
    }),
  ).toBeVisible();
});

// =========================================
// INVALID LOGIN TEST
// =========================================

test("invalid credentials do not grant access", async ({
  page,
}) => {
  await page.goto("/login");

  await fillLoginForm(
    page,
    TEST_EMAIL,
    "IncorrectPassword123",
  );

  const responsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(
        "/api/auth/login",
      ) &&
      response.request().method() === "POST",
  );

  await submitLogin(page);

  const response = await responsePromise;

  expect(response.status()).toBe(401);

  await expect(page).toHaveURL(
    /\/login(?:[/?#]|$)/,
  );
});