import api from "../api/axios";

import type {
  ApiResponse,
} from "../types/auth.types";

import type {
  Resume,
} from "../types/resume.types";

const resumeService = {
  async uploadResume(
    file: File,

    onProgress?: (
      percentage: number | null
    ) => void
  ) {
    const formData = new FormData();

    formData.append("resume", file);

    const response = await api.post<
      ApiResponse<Resume>
    >("/resumes/upload", formData, {
      headers: {
        "Content-Type": undefined,
      },

      onUploadProgress: (event) => {
        if (!event.total) {
          onProgress?.(null);
          return;
        }

        const percentage = Math.min(
          100,
          Math.round(
            (event.loaded * 100) / event.total
          )
        );

        onProgress?.(percentage);
      },
    });

    return response.data.data;
  },

  async getResumeById(resumeId: string) {
    const response = await api.get<
      ApiResponse<Resume>
    >(`/resumes/${resumeId}`);

    return response.data.data;
  },

  async deleteResume(resumeId: string) {
    const response = await api.delete<{
      success: boolean;
      message: string;
    }>(`/resumes/${resumeId}`);

    return response.data;
  },
};

export default resumeService;