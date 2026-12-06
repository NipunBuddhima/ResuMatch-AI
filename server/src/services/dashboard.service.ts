import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

class DashboardService {
  async getStats() {
    return {
      totalResumes: 0,
      totalAnalyses: 0,
      averageScore: null,
      totalJobMatches: 0,

      scoreHistory: [],
    };
  }

  async getRecentActivity(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return [
      {
        id: `account-${user._id.toString()}`,
        type: "account_created",
        title: "Account created",
        description: "Welcome to ResuMatch AI.",
        date: user.createdAt,
      },
    ];
  }
}

export default new DashboardService();