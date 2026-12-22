import { test } from "node:test";
import { strict as assert } from "node:assert";

import {
  cleanPdfText,
  getCategoryScores,
  createReportPdf,
  formatReportDate,
  writeTitle,
  writeSection,
  writeParagraph,
  writeScoreBar,
} from "./pdfReport.utils.js";

test("normalizes unsupported punctuation", () => {

  const result =
    cleanPdfText(
      "React — Node.js"
    );

  assert.equal(
    result,
    "React - Node.js"
  );
});

test("extracts valid ATS categories", () => {

  const result =
    getCategoryScores({
      categories: [
        {
          name: "Structure",
          earned: 18,
          max: 20,
        },
      ],
    });

  assert.deepEqual(
    result,
    [
      {
        label: "Structure",
        earned: 18,
        maximum: 20,
      },
    ]
  );
});

test("ignores invalid category scores", () => {

  const result =
    getCategoryScores({
      categories: [
        {
          name: "Skills",
          earned: 25,
          max: 20,
        },
      ],
    });

  assert.equal(
    result.length,
    0
  );
});

test("handles unavailable category scores", () => {

  assert.deepEqual(
    getCategoryScores(null),
    []
  );
});

test("formats report date correctly", () => {

  const result =
    formatReportDate(
      "2026-12-22T10:30:00.000Z"
    );

  assert.equal(
    result,
    "2026-12-22 10:30 UTC"
  );
});

test("generates a valid PDF buffer", async () => {

  const buffer =
    await createReportPdf(
      "Test Report",

      (doc) => {

        writeTitle(
          doc,
          "Resume Analysis",
          "sample-cv.pdf"
        );

        writeSection(
          doc,
          "ATS Score"
        );

        writeScoreBar(
          doc,
          "Overall",
          85
        );

        writeParagraph(
          doc,
          "This is a fictional test report."
        );
      }
    );

  assert.ok(
    buffer.length > 0
  );

  assert.equal(
    buffer.subarray(0, 5)
      .toString(),
    "%PDF-"
  );

  assert.ok(
    buffer.toString("latin1")
      .trimEnd()
      .endsWith("%%EOF")
  );
});