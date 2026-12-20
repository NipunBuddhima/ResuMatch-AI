import mongoose from "mongoose";

import { env } from "../config/env.js";

import Analysis from "../models/Analysis.js";
import Resume from "../models/Resume.js";

import scoringService from
  "../services/scoring.service.js";

import type { QueryFilter } from "mongoose";
import type { IAnalysis } from "../models/Analysis.js";

const applyChanges =
  process.argv.includes("--apply");

const backfillScores = async () => {
  let eligible = 0;
  let updated = 0;
  let skipped = 0;

  try {
    await mongoose.connect(
      env.MONGODB_URI
    );

   const filter: QueryFilter<IAnalysis> = {
  status: "completed",
  overallScore: null,
  scoreReport: null,
};

    const cursor = Analysis
      .find(filter)
      .select("userId resumeId")
      .cursor();

    for await (const analysis of cursor) {
      const resume = await Resume.findOne({
        _id: analysis.resumeId,

        userId: analysis.userId,
      }).select("+extractedText");

      const resumeText =
        resume?.extractedText?.trim();

      if (!resumeText) {
        skipped++;
        continue;
      }

      eligible++;

      if (!applyChanges) {
        continue;
      }

      const scoreReport =
        scoringService.calculateScore(
          resumeText
        );


        const updateFilter: QueryFilter<IAnalysis> = {
  _id: analysis._id,
  ...filter,
};

      const result =
        await Analysis.updateOne(

          updateFilter,
          {
            $set: {
              overallScore:
                scoreReport.overallScore,

              scoreReport,
            },
          },
          {
            timestamps: false,
          }
        );

      updated += result.modifiedCount;
    }

    console.log({
      applyChanges,
      eligible,
      updated,
      skipped,
    });
  } catch (error) {
    console.error(
      "Score migration failed",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void backfillScores();