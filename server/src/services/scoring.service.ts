import {
  SCORING_VERSION,
  ACTION_VERBS,
  TECHNOLOGY_PATTERN,
} from "../constants/scoring.constants.js";

import type {
  ScoreCheck,
  CategoryScore,
  ScoreReport,
  ScoreClassification,
} from "../types/scoring.types.js";

class ScoringService {
  private createCheck(
    label: string,
    points: number,
    passed: boolean,
    suggestion: string
  ): ScoreCheck {
    return {
      label,
      points,
      passed,
      suggestion,
    };
  }

  private calculateCategory(
    name: string,
    checks: ScoreCheck[]
  ): CategoryScore {
    const max = checks.reduce(
      (sum, check) => sum + check.points,
      0
    );

    const earned = checks.reduce(
      (sum, check) =>
        sum + (check.passed ? check.points : 0),
      0
    );

    return {
      name,
      earned,
      max,

      percentage:
        max > 0
          ? Math.round((earned / max) * 100)
          : 0,

      checks,
    };
  }

  private getClassification(
    score: number
  ): ScoreClassification {
    if (score >= 85) {
      return "Strong coverage";
    }

    if (score >= 65) {
      return "Good coverage";
    }

    if (score >= 40) {
      return "Partial coverage";
    }

    return "Limited coverage";
  }

  calculateScore(
    resumeText: string
  ): ScoreReport {
    // Normalize extracted text
    const text = resumeText
      .normalize("NFKC")
      .replace(/\r\n?/g, "\n")
      .trim();

    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const headings = lines.map((line) =>
      line
        .replace(/[:：]$/, "")
        .trim()
        .toLowerCase()
    );

    const hasHeading = (
      pattern: RegExp
    ): boolean => {
      return headings.some((heading) =>
        pattern.test(heading)
      );
    };

    // -------------------------
    // Contact and Context
    // -------------------------

    const hasEmail =
      /[^\s@]+@[^\s@]+\.[^\s@]+/
        .test(text);

    const hasSummary = hasHeading(
      /^(professional |career |personal )?(summary|profile|objective)$/
    );

    const hasProfessionalLink =
      /\b(github\.com|linkedin\.com|gitlab\.com)\//i
        .test(text);

    const contactCategory =
      this.calculateCategory(
        "Contact & Context",
        [
          this.createCheck(
            "Email address detected",
            10,
            hasEmail,
            "Include a valid professional email address."
          ),

          this.createCheck(
            "Professional summary heading",
            5,
            hasSummary,
            "Consider adding a concise professional summary."
          ),

          this.createCheck(
            "Professional profile link",
            5,
            hasProfessionalLink,
            "Include a relevant GitHub, LinkedIn or GitLab profile if available."
          ),
        ]
      );

    // -------------------------
    // Resume Structure
    // -------------------------

    const hasExperienceOrProjects =
      hasHeading(
        /^(?:(?:work|professional|relevant|industry) )?experience$|^(?:(?:academic|personal|selected|technical) )?projects$|^internships?$/
      );

    const hasEducation =
      hasHeading(
        /^(education|academic background|qualifications|certifications?)$/
      );

    const hasSkills =
      hasHeading(
        /^(technical |core |professional )?skills$|^technologies$|^tech stack$/
      );

    const structureCategory =
      this.calculateCategory(
        "Resume Structure",
        [
          this.createCheck(
            "Experience or projects section",
            10,
            hasExperienceOrProjects,
            "Use a clear heading for work experience or projects."
          ),

          this.createCheck(
            "Education or certifications section",
            5,
            hasEducation,
            "Clearly label your education or relevant certifications."
          ),

          this.createCheck(
            "Skills section",
            5,
            hasSkills,
            "Organize your relevant technologies in a skills section."
          ),
        ]
      );

    // -------------------------
    // Technical Evidence
    // -------------------------

    const matchedTechnologies =
      text.match(TECHNOLOGY_PATTERN) ?? [];

    const uniqueTechnologies = [
      ...new Set(
        matchedTechnologies.map(
          (technology) =>
            technology
              .toLowerCase()
              .replaceAll(".", "")
        )
      ),
    ];

    const actionPattern = new RegExp(
      "^(?:[-•*▪]\\s*)?(" +
        ACTION_VERBS.join("|") +
        ")\\b",
      "i"
    );

    const contributionLines = [
      ...new Set(
        lines.filter(
          (line) =>
            actionPattern.test(line) &&
            line.split(/\s+/).length >= 5
        )
      ),
    ];

    const hasTechnologyEvidence =
      contributionLines.some(
        (line) =>
          Boolean(
            line.match(TECHNOLOGY_PATTERN)
          )
      );

    const technicalCategory =
      this.calculateCategory(
        "Technical Evidence",
        [
          this.createCheck(
            "Recognized technical skills",
            10,
            uniqueTechnologies.length >= 2,
            "Name relevant technologies that you have actually used."
          ),

          this.createCheck(
            "Technology used in a contribution",
            10,
            hasTechnologyEvidence,
            "Explain how you used a technology to complete a specific task."
          ),
        ]
      );

    // -------------------------
    // Contributions
    // -------------------------

    const hasMeasurableResult =
      contributionLines.some((line) =>
        /\d+(?:\.\d+)?\s*(?:%|ms\b|seconds?\b|users?\b|tests?\b|endpoints?\b|requests?\b|services?\b)/i
          .test(line)
      );

    const contributionsCategory =
      this.calculateCategory(
        "Contributions & Achievements",
        [
          this.createCheck(
            "Action-led contribution",
            10,
            contributionLines.length >= 1,
            "Describe a specific contribution using an action verb."
          ),

          this.createCheck(
            "Multiple distinct contributions",
            5,
            contributionLines.length >= 2,
            "Include another relevant contribution if available."
          ),

          this.createCheck(
            "Measurable scope or achievement",
            10,
            hasMeasurableResult,
            "Add measurable results or project scope when supported by evidence."
          ),
        ]
      );

    // -------------------------
    // Extracted Text Readability
    // -------------------------

    const hasReadableLines =
      lines.length >= 8;

    const hasNoReplacementCharacters =
      text.length > 0 &&
      !text.includes("\uFFFD");

    const hasReasonableLineLengths =
      lines.length > 0 &&
      lines.every(
        (line) => line.length <= 500
      );

    const readabilityCategory =
      this.calculateCategory(
        "Extracted Text Readability",
        [
          this.createCheck(
            "Multiple readable text lines",
            5,
            hasReadableLines,
            "Review your extracted resume text and PDF line breaks."
          ),

          this.createCheck(
            "No replacement characters",
            5,
            hasNoReplacementCharacters,
            "Check the PDF for incorrectly extracted characters."
          ),

          this.createCheck(
            "Reasonable text line lengths",
            5,
            hasReasonableLineLengths,
            "Check whether PDF columns or paragraphs were merged during extraction."
          ),
        ]
      );

    // -------------------------
    // Final score
    // -------------------------

    const categories = [
      contactCategory,
      structureCategory,
      technicalCategory,
      contributionsCategory,
      readabilityCategory,
    ];

    const overallScore =
      categories.reduce(
        (sum, category) =>
          sum + category.earned,
        0
      );

    // Prioritize missed checks with
    // the highest available marks
    const recommendations = categories
      .flatMap(
        (category) => category.checks
      )
      .filter((check) => !check.passed)
      .sort(
        (a, b) => b.points - a.points
      )
      .slice(0, 5)
      .map(
        (check) => check.suggestion
      );

    return {
      version: SCORING_VERSION,

      overallScore,

      classification:
        this.getClassification(overallScore),

      categories,

      recommendations,
    };
  }
}

export default new ScoringService();