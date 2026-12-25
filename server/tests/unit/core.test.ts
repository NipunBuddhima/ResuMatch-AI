import assert from "node:assert/strict";
import { test } from "node:test";

import scoringService from "../../src/services/scoring.service.js";

import {
  validatePdfFile,
  MAX_PDF_BYTES,
} from "../../src/utils/pdfSafety.js";

import {
  hasUnsupportedNumbers,
  hasValidSourceEvidence,
} from "../../src/utils/resumeImprovementGuard.js";

const sampleResume = `
Alex Morgan
Software Engineer

Professional Summary
Full-stack developer with experience in web applications.

Technical Skills
JavaScript, TypeScript, React, Node.js, Express.js,
MongoDB, Git, Docker, REST APIs.

Education
Bachelor of Science in Software Engineering.

Experience
Developed a fictional resume management application.

Projects
Implemented REST APIs and responsive user interfaces.
`;

function createPdfFile(
  content = "%PDF-1.4\nTest content",
  originalname = "resume.pdf",
  mimetype = "application/pdf",
) {
  const buffer = Buffer.from(content);

  return {
    originalname,
    mimetype,
    buffer,
    size: buffer.length,
  };
}

// =========================================
// ATS SCORE TESTS
// =========================================

test("ATS score should be between 0 and 100", async () => {
  const result =
    await scoringService.calculateScore(sampleResume);

  assert.equal(typeof result.overallScore, "number");

  assert.ok(Number.isFinite(result.overallScore));

  assert.ok(
    result.overallScore >= 0 &&
      result.overallScore <= 100,
  );
});

test("same resume should produce the same ATS score", async () => {
  const first =
    await scoringService.calculateScore(sampleResume);

  const second =
    await scoringService.calculateScore(sampleResume);

  assert.equal(
    first.overallScore,
    second.overallScore,
  );
});

// =========================================
// PDF VALIDATION TESTS
// =========================================

test("accepts a permitted PDF header and file metadata", () => {
  assert.doesNotThrow(() => {
    validatePdfFile(createPdfFile());
  });
});

test("rejects an invalid file extension", () => {
  assert.throws(() => {
    validatePdfFile(
      createPdfFile("%PDF-1.4", "resume.exe"),
    );
  });
});

test("rejects an invalid MIME type", () => {
  assert.throws(() => {
    validatePdfFile(
      createPdfFile(
        "%PDF-1.4",
        "resume.pdf",
        "text/plain",
      ),
    );
  });
});

test("rejects an empty PDF", () => {
  assert.throws(() => {
    validatePdfFile(createPdfFile(""));
  });
});

test("rejects a fake PDF signature", () => {
  assert.throws(() => {
    validatePdfFile(
      createPdfFile("This is not a PDF"),
    );
  });
});

test("rejects an oversized PDF", () => {
  const buffer = Buffer.alloc(MAX_PDF_BYTES + 1);

  buffer.write("%PDF-1.4");

  assert.throws(() => {
    validatePdfFile({
      originalname: "large.pdf",
      mimetype: "application/pdf",
      buffer,
      size: buffer.length,
    });
  });
});

// =========================================
// RESUME IMPROVEMENT SAFETY TESTS
// =========================================

test("detects unsupported numerical claims", () => {
  const original =
    "Developed a resume management application.";

  const rewritten =
    "Developed a resume management application that increased productivity by 90%.";

  assert.equal(
    hasUnsupportedNumbers(original, rewritten),
    true,
  );
});

test("allows numbers already present in the original text", () => {
  const original =
    "Completed 3 software development projects.";

  const rewritten =
    "Successfully completed 3 software development projects.";

  assert.equal(
    hasUnsupportedNumbers(original, rewritten),
    false,
  );
});

test("accepts valid source evidence", () => {
  assert.equal(
    hasValidSourceEvidence(sampleResume, [
      "Developed a fictional resume management application.",
    ]),
    true,
  );
});

test("rejects invented source evidence", () => {
  assert.equal(
    hasValidSourceEvidence(sampleResume, [
      "Managed a team of 50 senior engineers.",
    ]),
    false,
  );
});