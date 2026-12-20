import api from "../api/axios";

import type {
  ApiResponse,
} from "../types/auth.types";

import type {
  ImprovementRequest,
  ImprovementResult,
} from "../types/resumeImprovement.types";

export const improveResume = async (
  request: ImprovementRequest
): Promise<ImprovementResult> => {
  let endpoint: string;

  const commonPayload = {
    text: request.text,
    consent: request.consent,
    synthetic: request.synthetic,
  };

  let payload:
    | (typeof commonPayload & { targetRole: string })
    | (typeof commonPayload & { jobDescription: string });

  if (request.mode === "keywords") {
    endpoint = "/ai/keyword-suggestions";

    payload = {
      ...commonPayload,
      jobDescription: request.jobDescription,
    };

  } else {
    const endpoints = {
      summary: "/ai/improve-summary",
      bullet: "/ai/improve-bullet",
      project: "/ai/improve-project",
    };

    endpoint = endpoints[request.mode];

    payload = {
      ...commonPayload,
      targetRole: request.targetRole,
    };
  }

  const response = await api.post<
    ApiResponse<ImprovementResult>
  >(
    endpoint,
    payload,
    {
      timeout: 90000,
    }
  );

  return response.data.data;
};