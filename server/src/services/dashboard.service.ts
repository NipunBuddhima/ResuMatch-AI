import User from "../models/User.js";
import Resume from "../models/Resume.js";

import { AppError } from "../utils/AppError.js";

class DashboardService {
  async getStats(userId: string) {
    const totalResumes =
      await Resume.countDocuments({
        userId,
      });

    return {
      totalResumes,

      totalAnalyses: 0,
      averageScore: null,
      totalJobMatches: 0,

      scoreHistory: [],
    };
  }

  async getRecentActivity(userId: string) {
    const [user, resumes] = await Promise.all([
      User.findById(userId),

      Resume.find({ userId })
        .select("originalName createdAt")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    if (!user) {
      throw new AppError(
        "User not found",
        404
      );
    }

    const activities = [
      ...resumes.map((resume) => ({
        id: `resume-${resume._id.toString()}`,

        type: "resume_uploaded",

        title: "Resume uploaded",

        description: resume.originalName,

        date: resume.createdAt,

        href: `/dashboard/resumes/${resume._id.toString()}`,
      })),

      {
        id: `account-${user._id.toString()}`,

        type: "account_created",

        title: "Account created",

        description: "Welcome to ResuMatch AI.",

        date: user.createdAt,

        href: null,
      },
    ];

    return activities
      .sort(
        (a, b) =>
          b.date.getTime() - a.date.getTime()
      )
      .slice(0, 5);
  }
}

export default new DashboardService();