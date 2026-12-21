import type {
  AnalysisReport,
} from "../types/analysisHistory.types";

const formatList = (
  items: string[]
): string => {
  return items.length
    ? items.map((item) => `- ${item}`).join("\n")
    : "None recorded";
};

export const downloadAnalysisReport = (
  report: AnalysisReport
): void => {

  const feedback = report.feedback;

  const suggestions =
    feedback.suggestions ?? [];

  const content = [
    "RESUMATCH AI",
    "RESUME ANALYSIS REPORT",
    "========================================",

    `Resume: ${report.resumeName}`,

    `Analysis ID: ${report.id}`,

    `Generated: ${report.createdAt}`,

    `ATS Score: ${
      report.overallScore === null
        ? "Unavailable"
        : `${report.overallScore}/100`
    }`,

    `Scoring rubric: ${
      report.rubricVersion ?? "Unavailable"
    }`,

    `AI Model: ${report.model}`,

    "",
    "PROFESSIONAL SUMMARY",
    feedback.summary,

    "",
    "STRENGTHS",
    formatList(feedback.strengths ?? []),

    "",
    "WEAKNESSES",
    formatList(feedback.weaknesses ?? []),

    "",
    "TECHNICAL SKILLS",
    formatList(feedback.technicalSkills ?? []),

    "",
    "SOFT SKILLS",
    formatList(feedback.softSkills ?? []),

    "",
    "DETECTED SECTIONS",
    formatList(feedback.detectedSections ?? []),

    "",
    "MISSING SECTIONS",
    formatList(feedback.missingSections ?? []),

    "",
    "IMPROVEMENT SUGGESTIONS",

    ...suggestions.map(
      (item, index) =>
        `${index + 1}. ${item.title}\n` +
        `Priority: ${item.priority}\n` +
        `${item.description}\n`
    ),

    "",
    "IMPORTANT NOTE",
    "This AI-generated report is advisory.",
    "The ATS score is a resume-text checklist,",
    "not a prediction of recruitment outcomes.",

  ].join("\n");

  const blob = new Blob(
    [content],
    {
      type: "text/plain;charset=utf-8",
    }
  );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    `resumatch-analysis-${report.id}.txt`;

  try {
    document.body.appendChild(link);

    link.click();

  } finally {
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
};