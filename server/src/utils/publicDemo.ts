import {
  createHash,
  timingSafeEqual,
} from "node:crypto";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";

import path from "node:path";

import { env } from "../config/env.js";

// Use the same AppError import path as your existing services.
import { AppError } from "./AppError.js";

export const DEMO_RESUME_TEXT = `
Sample Candidate - Fictional

Junior Software Engineer

Professional Summary
Motivated software engineering graduate with practical
experience in full-stack web development.

Technical Skills
JavaScript, TypeScript, React, Node.js, Express.js,
MongoDB, Git, Docker and REST APIs.

Education
Bachelor of Science in Software Engineering.

Projects
Developed a fictional resume management application.
Implemented REST APIs and responsive user interfaces.
Created automated tests and Docker containers.
`;

export const DEMO_JOB_DESCRIPTION = `
Fictional Junior Software Engineer position.

We are looking for a graduate with knowledge of
JavaScript, TypeScript, React, Node.js, Express.js,
MongoDB, REST APIs, Git and Docker.

Experience with automated testing, teamwork and
problem solving is desirable.

This is a fictional job description created for
portfolio demonstration purposes.
`;

function normalize(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function demoActive() {
  return (
    env.PUBLIC_DEMO_MODE ||
    env.RECORD_DEMO_FIXTURES
  );
}

export function assertDemoResumeText(text: string) {
  if (!demoActive()) return;

  if (
    normalize(text) !==
    normalize(DEMO_RESUME_TEXT)
  ) {
    throw new AppError(
      "Please use the provided fictional demo resume.",
      400,
    );
  }
}

export function assertDemoJobDescription(
  text: string,
) {
  if (!demoActive()) return;

  if (
    normalize(text) !==
    normalize(DEMO_JOB_DESCRIPTION)
  ) {
    throw new AppError(
      "Please use the provided fictional job description.",
      400,
    );
  }
}

export function assertDemoExcerpt(text: string) {
  if (!demoActive()) return;

  const excerpt = normalize(text);

  if (
    excerpt.length < 3 ||
    !normalize(DEMO_RESUME_TEXT).includes(excerpt)
  ) {
    throw new AppError(
      "Please select text from the fictional demo resume.",
      400,
    );
  }
}

export function assertDemoTargetRole(
  targetRole?: string,
) {
  if (!demoActive()) return;

  const allowedRoles = [
    "",
    "Junior Software Engineer",
  ];

  if (
    !allowedRoles.includes(
      normalize(targetRole ?? ""),
    )
  ) {
    throw new AppError(
      "Use Junior Software Engineer as the demo target role.",
      400,
    );
  }
}

export function assertDemoPdf(buffer: Buffer) {
  if (!env.PUBLIC_DEMO_MODE) return;

  const fixturePath = path.resolve(
    process.cwd(),
    "public",
    "demo-resume.pdf",
  );

  if (!existsSync(fixturePath)) {
    throw new AppError(
      "Demo resume is temporarily unavailable.",
      503,
    );
  }

  const expected = createHash("sha256")
    .update(readFileSync(fixturePath))
    .digest();

  const received = createHash("sha256")
    .update(buffer)
    .digest();

  if (!timingSafeEqual(expected, received)) {
    throw new AppError(
      "Public demo only accepts the provided fictional PDF.",
      400,
    );
  }
}

export async function replayDemo<T>(
  kind: string,
  inputs: string[],
  liveOperation: () => Promise<T>,
): Promise<T> {
  if (!demoActive()) {
    return liveOperation();
  }

  if (
    env.AI_DATA_MODE !== "synthetic" ||
    !/^[a-z0-9_-]+$/i.test(kind)
  ) {
    throw new AppError(
      "Invalid demo configuration.",
      503,
    );
  }

  const hash = createHash("sha256")
    .update(
      JSON.stringify([
        kind,
        ...inputs.map(normalize),
      ]),
    )
    .digest("hex");

  const directory = path.resolve(
    process.cwd(),
    "demo-fixtures",
  );

  const filePath = path.join(
    directory,
    `${kind}-${hash}.json`,
  );

  // Public demo never calls the AI provider.
  if (env.PUBLIC_DEMO_MODE) {
    if (!existsSync(filePath)) {
      throw new AppError(
        "This sample response has not been recorded yet.",
        503,
      );
    }

    return JSON.parse(
      readFileSync(filePath, "utf8"),
    ) as T;
  }

  // Record real responses only in local development.
  if (env.NODE_ENV === "production") {
    throw new AppError(
      "Recording is disabled in production.",
      503,
    );
  }

  const result = await liveOperation();

  const serialized = JSON.stringify(
    result,
    null,
    2,
  );

  if (!serialized) {
    throw new AppError(
      "Unable to record sample response.",
      500,
    );
  }

  mkdirSync(directory, {
    recursive: true,
  });

  writeFileSync(filePath, serialized, "utf8");

  return result;
}