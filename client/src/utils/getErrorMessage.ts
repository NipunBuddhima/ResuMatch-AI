import axios from "axios";

export const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};