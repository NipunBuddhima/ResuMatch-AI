import { test } from "node:test";
import { strict as assert } from "node:assert";

import {
  calculateJobMatch,
} from "./jobMatchScore.js";

import type {
  JobRequirement,
} from "../types/jobMatch.types.js";

test("calculates weighted job match score correctly", () => {
  const requirements: JobRequirement[] = [
    {
      skill: "React",
      priority: "required",
      evidence: "React is required",
    },
    {
      skill: "Node.js",
      priority: "required",
      evidence: "Node.js is required",
    },
    {
      skill: "Docker",
      priority: "preferred",
      evidence: "Docker is preferred",
    },
  ];

  const result = calculateJobMatch(
    "Experienced with React and Node.js",
    requirements
  );

  assert.equal(result.matchScore, 80);

  assert.deepEqual(
    result.matchedSkills,
    ["React", "Node.js"]
  );

  assert.deepEqual(
    result.missingSkills,
    ["Docker"]
  );
});

test("recognizes skill aliases", () => {
  const result = calculateJobMatch(
    "Experience with ReactJS and NodeJS",
    [
      {
        skill: "React.js",
        priority: "required",
        evidence: "React.js",
      },
      {
        skill: "Node.js",
        priority: "required",
        evidence: "Node.js",
      },
    ]
  );

  assert.equal(result.matchScore, 100);
});

test("does not match Java inside JavaScript", () => {
  const result = calculateJobMatch(
    "Experienced JavaScript Developer",
    [
      {
        skill: "Java",
        priority: "required",
        evidence: "Java",
      },
    ]
  );

  assert.equal(result.matchScore, 0);

  assert.deepEqual(
    result.missingSkills,
    ["Java"]
  );
});

test("does not count duplicate skill aliases", () => {
  const result = calculateJobMatch(
    "React developer",
    [
      {
        skill: "React",
        priority: "preferred",
        evidence: "React",
      },
      {
        skill: "ReactJS",
        priority: "required",
        evidence: "ReactJS",
      },
      {
        skill: "Docker",
        priority: "preferred",
        evidence: "Docker",
      },
    ]
  );

  assert.equal(result.requirements.length, 2);
  assert.equal(result.matchScore, 67);
});

test("returns zero when no requirements are provided", () => {
  const result = calculateJobMatch(
    "React developer",
    []
  );

  assert.equal(result.matchScore, 0);
});