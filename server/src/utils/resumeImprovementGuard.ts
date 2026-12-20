import { normalizeText } from "./jobMatchScore.js";

const extractNumericTokens = (
  value: string
): string[] => {
  const matches = value.match(
    /[+-]?\d+(?:[.,]\d+)*(?:\s*%)?/g
  ) ?? [];

  return matches.map(
    (item) => item.replace(/\s+/g, "")
  );
};

export const hasUnsupportedNumbers = (
  originalText: string,
  rewrittenText: string
): boolean => {
  const originalNumbers = new Set(
    extractNumericTokens(originalText)
  );

  const rewrittenNumbers =
    extractNumericTokens(rewrittenText);

  return rewrittenNumbers.some(
    (number) => !originalNumbers.has(number)
  );
};

export const hasValidSourceEvidence = (
  originalText: string,
  evidence: string[]
): boolean => {
  const normalizedOriginal =
    normalizeText(originalText);

  return (
    evidence.length > 0 &&
    evidence.every((item) => {
      const normalizedItem = normalizeText(item);

      return (
        normalizedItem.length > 0 &&
        normalizedOriginal.includes(normalizedItem)
      );
    })
  );
};