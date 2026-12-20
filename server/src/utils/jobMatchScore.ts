import type {
  JobRequirement,
  JobMatchResult,
  SkillPriority,
} from "../types/jobMatch.types.js";

const skillAliases: string[][] = [
  ["react", "react.js", "reactjs"],
  ["node.js", "nodejs", "node js"],
  ["express", "express.js", "expressjs"],
  ["javascript", "js"],
  ["typescript", "ts"],
  ["mongodb", "mongo db"],
  ["postgresql", "postgres"],
  ["next.js", "nextjs", "next js"],
  ["rest api", "rest apis", "restful api", "restful apis"],
  ["amazon web services", "aws"],
  ["continuous integration and continuous delivery", "ci/cd"],
];

const priorityWeight: Record<SkillPriority, number> = {
  required: 2,
  preferred: 1,
  unspecified: 1,
};

const priorityRank: Record<SkillPriority, number> = {
  required: 3,
  preferred: 2,
  unspecified: 1,
};

export const normalizeText = (value: string): string => {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
};

const escapeRegex = (value: string): string => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

const getAliases = (skill: string): string[] => {
  const normalized = normalizeText(skill);

  return skillAliases.find(
    (group) => group.includes(normalized)
  ) ?? [normalized];
};

export const containsSkill = (
  text: string,
  skill: string
): boolean => {
  const normalized = normalizeText(skill);

  if (!normalized) {
    return false;
  }

  const pattern = new RegExp(
    `(^|[^\\p{L}\\p{N}_+#])` +
    escapeRegex(normalized) +
    `(?=$|[^\\p{L}\\p{N}_+#])`,
    "u"
  );

  return pattern.test(normalizeText(text));
};

export const calculateJobMatch = (
  resumeText: string,
  requirements: JobRequirement[]
): JobMatchResult => {
  const uniqueSkills = new Map<string, JobRequirement>();

  for (const requirement of requirements) {
    const key = getAliases(requirement.skill)[0]!;

    const previous = uniqueSkills.get(key);

    if (
      !previous ||
      priorityRank[requirement.priority] >
        priorityRank[previous.priority]
    ) {
      uniqueSkills.set(key, requirement);
    }
  }

  const results = [...uniqueSkills.values()].map(
    (requirement) => ({
      ...requirement,

      matched: getAliases(requirement.skill).some(
        (alias) => containsSkill(resumeText, alias)
      ),
    })
  );

  let totalPoints = 0;
  let earnedPoints = 0;

  for (const requirement of results) {
    const weight = priorityWeight[requirement.priority];

    totalPoints += weight;

    if (requirement.matched) {
      earnedPoints += weight;
    }
  }

  const matchScore =
    totalPoints > 0
      ? Math.round((earnedPoints / totalPoints) * 100)
      : 0;

  const matchedSkills = results
    .filter((item) => item.matched)
    .map((item) => item.skill);

  const missingSkills = results
    .filter((item) => !item.matched)
    .map((item) => item.skill);

  const recommendations = results
    .filter((item) => !item.matched)
    .sort(
      (a, b) =>
        priorityRank[b.priority] - priorityRank[a.priority]
    )
    .map((item) =>
      `If you have experience with ${item.skill}, ` +
      `include relevant project evidence in your CV. ` +
      `Otherwise, consider developing this skill.`
    );

  if (missingSkills.length === 0 && results.length > 0) {
    recommendations.push(
      "All extracted skills are mentioned in your CV. " +
      "Strengthen your application with measurable project achievements."
    );
  }

  return {
    matchScore,
    requirements: results,
    matchedSkills,
    missingSkills,
    recommendations,
  };
};