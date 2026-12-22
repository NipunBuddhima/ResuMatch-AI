import User from "../models/User.js";
import Resume from "../models/Resume.js";

import { AppError } from "../utils/AppError.js";

import analysisHistoryService from
  "./analysisHistory.service.js";

import {
  getJobMatchById,
} from "./jobMatch.service.js";

import {
  createReportPdf,
  formatReportDate,
  getCategoryScores,
  writeTitle,
  writeMetadata,
  writeSection,
  writeParagraph,
  writeList,
  writeScoreBar,
} from "../utils/pdfReport.utils.js";

interface AccountName {
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
}

const getAccountName = async (
  userId: string
): Promise<string> => {

  const user = await User
    .findById(userId)
    .select(
      "name fullName firstName lastName"
    )
    .lean<AccountName>();

  if (!user) {
    throw new AppError(
      "User not found",
      404
    );
  }

  return (
    user.name ||
    user.fullName ||
    [
      user.firstName,
      user.lastName,
    ].filter(Boolean).join(" ") ||
    "Account holder"
  );
};

class ReportService {

  // Resume Analysis PDF
  async generateAnalysisPdf(
    userId: string,
    analysisId: string
  ): Promise<Buffer> {

    // Reuse existing ownership-protected report service
    const report =
      await analysisHistoryService.getReportById(
        userId,
        analysisId
      );

    const accountName =
      await getAccountName(userId);

    const feedback =
      report.feedback;

    return createReportPdf(
      "Resume Analysis Report",

      (doc) => {

        writeTitle(
          doc,
          "Resume Analysis Report",
          report.resumeName
        );

        writeMetadata(
          doc,
          "Prepared for",
          accountName
        );

        writeMetadata(
          doc,
          "Analysis date",
          formatReportDate(
            report.createdAt
          )
        );

        writeMetadata(
          doc,
          "AI model",
          report.model
        );

        writeMetadata(
          doc,
          "Scoring version",
          report.rubricVersion ??
          "Unavailable"
        );

        // Overall ATS Score
        writeSection(
          doc,
          "Overall ATS Score"
        );

        writeScoreBar(
          doc,
          "ATS score",
          report.overallScore
        );

        writeParagraph(
          doc,
          "This score measures resume-text checklist coverage. It does not predict hiring outcomes."
        );

        // Category Scores
        const categories =
          getCategoryScores(
            report.scoreReport
          );

        if (categories.length > 0) {

          writeSection(
            doc,
            "Category Score Breakdown"
          );

          for (const category of categories) {

            writeScoreBar(
              doc,
              category.label,
              category.earned,
              category.maximum
            );
          }

        } else {

          writeParagraph(
            doc,
            "Detailed category scores are unavailable for this report."
          );
        }

        // AI Summary
        writeSection(
          doc,
          "Professional Summary"
        );

        writeParagraph(
          doc,
          feedback.summary ??
          "No summary recorded."
        );

        // Strengths
        writeSection(
          doc,
          "Strengths"
        );

        writeList(
          doc,
          feedback.strengths ?? []
        );

        // Weaknesses
        writeSection(
          doc,
          "Areas for Improvement"
        );

        writeList(
          doc,
          feedback.weaknesses ?? []
        );

        // Skills
        writeSection(
          doc,
          "Technical Skills"
        );

        writeList(
          doc,
          feedback.technicalSkills ?? []
        );

        writeSection(
          doc,
          "Soft Skills"
        );

        writeList(
          doc,
          feedback.softSkills ?? []
        );

        // Resume Sections
        writeSection(
          doc,
          "Detected Sections"
        );

        writeList(
          doc,
          feedback.detectedSections ?? []
        );

        writeSection(
          doc,
          "Missing Sections"
        );

        writeList(
          doc,
          feedback.missingSections ?? []
        );

        // Improvement Suggestions
        writeSection(
          doc,
          "Improvement Recommendations"
        );

        const suggestions =
          feedback.suggestions ?? [];

        if (suggestions.length === 0) {
          writeParagraph(
            doc,
            "No recommendations recorded."
          );
        }

        suggestions.forEach(
          (suggestion, index) => {

            writeParagraph(
              doc,
              `${index + 1}. ${suggestion.title} ` +
              `(${suggestion.priority} priority)`
            );

            writeParagraph(
              doc,
              suggestion.description
            );
          }
        );

        // Disclaimer
        writeSection(
          doc,
          "Important Information"
        );

        writeParagraph(
          doc,
          "AI-generated feedback is advisory and may contain inaccuracies. Verify all suggestions before modifying your resume."
        );

        writeParagraph(
          doc,
          "This report contains saved analysis information. Keep it private unless you intend to share it."
        );
      }
    );
  }

  // Job Matching PDF
  async generateJobMatchPdf(
    userId: string,
    matchId: string
  ): Promise<Buffer> {

    const match =
      await getJobMatchById(
        userId,
        matchId
      );

    const accountName =
      await getAccountName(userId);

    const resume = await Resume
      .findOne({
        _id: match.resumeId,
        userId,
      })
      .select("originalName")
      .lean();

    const resumeName =
      resume?.originalName ??
      "Resume unavailable";

    return createReportPdf(
      "Job Matching Report",

      (doc) => {

        writeTitle(
          doc,
          "Job Matching Report",
          match.jobTitle
        );

        writeMetadata(
          doc,
          "Prepared for",
          accountName
        );

        writeMetadata(
          doc,
          "Resume",
          resumeName
        );

        writeMetadata(
          doc,
          "Report date",
          formatReportDate(
            match.createdAt
          )
        );

        writeMetadata(
          doc,
          "AI model",
          match.model
        );

        // Overall Match Score
        writeSection(
          doc,
          "Job Match Score"
        );

        writeScoreBar(
          doc,
          "Overall match",
          match.matchScore
        );

        const required =
          match.requirements.filter(
            (item) =>
              item.priority === "required"
          );

        const preferred =
          match.requirements.filter(
            (item) =>
              item.priority === "preferred"
          );

        const unspecified =
          match.requirements.filter(
            (item) =>
              item.priority === "unspecified"
          );

        // Coverage Breakdown
        writeSection(
          doc,
          "Skill Coverage"
        );

        writeScoreBar(
          doc,
          "Required skills",
          required.length
            ? required.filter(
                (item) => item.matched
              ).length
            : null,
          required.length || 1
        );

        writeScoreBar(
          doc,
          "Preferred skills",
          preferred.length
            ? preferred.filter(
                (item) => item.matched
              ).length
            : null,
          preferred.length || 1
        );

        if (unspecified.length > 0) {

          writeScoreBar(
            doc,
            "Other listed skills",
            unspecified.filter(
              (item) => item.matched
            ).length,
            unspecified.length
          );
        }

        // Matched Skills
        writeSection(
          doc,
          "Matched Skills"
        );

        writeList(
          doc,
          match.matchedSkills ?? []
        );

        // Missing Skills
        writeSection(
          doc,
          "Skills Not Found in Resume"
        );

        writeList(
          doc,
          match.missingSkills ?? []
        );

        // Detailed Requirements
        writeSection(
          doc,
          "Detailed Skill Comparison"
        );

        for (
          const item of match.requirements
        ) {

          writeParagraph(
            doc,
            `${item.skill} | ${item.priority} | ` +
            `${item.matched ? "Matched" : "Not found"}`
          );

          writeParagraph(
            doc,
            `Job description evidence: ${item.evidence}`
          );
        }

        // Recommendations
        writeSection(
          doc,
          "Skill Gap Recommendations"
        );

        writeList(
          doc,
          match.recommendations ?? []
        );

        // Disclaimer
        writeSection(
          doc,
          "Important Information"
        );

        writeParagraph(
          doc,
          "The job match score represents skill mentions in the resume. It does not establish actual proficiency or hiring probability."
        );

        writeParagraph(
          doc,
          "Add missing skills to your resume only when you genuinely possess the relevant experience."
        );
      }
    );
  }
}

export default new ReportService();