import {
  MAX_RESUME_SIZE,
  ALLOWED_FILE_TYPE,
} from "../constants/resume.constants";

export const validateResume = (
  file: File
): string | null => {
  if (
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return "Only PDF files are allowed.";
  }

  if (
    file.type &&
    file.type !== ALLOWED_FILE_TYPE
  ) {
    return "Please select a valid PDF file.";
  }

  if (file.size === 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_RESUME_SIZE) {
    return "File size must not exceed 5 MB.";
  }

  if (file.name.length > 255) {
    return "The file name is too long.";
  }

  return null;
};