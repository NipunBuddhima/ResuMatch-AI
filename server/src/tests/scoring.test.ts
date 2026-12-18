import assert from "node:assert/strict";

import scoringService from
  "../services/scoring.service.js";

const sampleResume = `
sample@example.org
github.com/sample-developer

Summary
Software engineering graduate.

Skills
React, TypeScript, Docker

Projects
Developed a React application supporting 100 users.
Implemented a REST API for appointment booking.

Education
Bachelor of Software Engineering.
`;

// Test 1 - Complete resume
const result =
  scoringService.calculateScore(sampleResume);

assert.equal(result.overallScore, 100);

console.log("PASS: Complete resume");

// Test 2 - Empty resume
const emptyResult =
  scoringService.calculateScore("");

assert.equal(emptyResult.overallScore, 0);

console.log("PASS: Empty resume");

// Test 3 - Missing measurable result
const noMetrics = sampleResume.replace(
  "100 users",
  "multiple users"
);

assert.equal(
  scoringService.calculateScore(noMetrics)
    .overallScore,
  90
);

console.log("PASS: Missing measurable result");

// Test 4 - Deterministic scoring
assert.deepEqual(
  scoringService.calculateScore(sampleResume),
  scoringService.calculateScore(sampleResume)
);

console.log("PASS: Deterministic scoring");

// Test 5 - Category weights
const totalWeight = result.categories.reduce(
  (sum, category) => sum + category.max,
  0
);

assert.equal(totalWeight, 100);

console.log("PASS: Category weights");

// Test 6 - Windows line endings
assert.deepEqual(
  scoringService.calculateScore(sampleResume),
  scoringService.calculateScore(
    sampleResume.replace(/\n/g, "\r\n")
  )
);

console.log("PASS: Windows line endings");

// Test 7 - Recommendations
assert.ok(
  scoringService.calculateScore("")
    .recommendations.length > 0
);

console.log("PASS: Improvement recommendations");

// Test 8 - Score classification
assert.equal(
  result.classification,
  "Strong coverage"
);

console.log("PASS: Score classification");

console.log("\nAll 8 scoring tests passed.");