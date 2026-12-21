export const escapeRegex = (value: string): string => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

export const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

export const buildDateRange = (
  dateFrom: string,
  dateTo: string
): {
  $gte?: Date;
  $lt?: Date;
} => {
  const range: {
    $gte?: Date;
    $lt?: Date;
  } = {};

  if (dateFrom) {
    range.$gte = new Date(
      `${dateFrom}T00:00:00.000Z`
    );
  }

  if (dateTo) {
    const endDate = new Date(
      `${dateTo}T00:00:00.000Z`
    );

    endDate.setUTCDate(
      endDate.getUTCDate() + 1
    );

    range.$lt = endDate;
  }

  return range;
};

export const getRubricVersion = (
  scoreReport: unknown
): string | null => {
  if (
    !scoreReport ||
    typeof scoreReport !== "object"
  ) {
    return null;
  }

  const report = scoreReport as Record<
    string,
    unknown
  >;

  const version =
    report.rubricVersion ??
    report.version ??
    report.scoringVersion;

  return typeof version === "string"
    ? version
    : null;
};