export function formatRelativeTime(
  timestamp: number,
  locale?: string,
  nowLabel = "now",
) {
  const now = Date.now();
  const diffSeconds = Math.round((timestamp - now) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  if (absSeconds < 5) {
    return nowLabel;
  }
  if (absSeconds < 60) {
    const value = Math.max(1, Math.round(absSeconds));
    return diffSeconds < 0 ? `${value}s ago` : `in ${value}s`;
  }
  if (absSeconds < 60 * 60) {
    const value = Math.max(1, Math.round(absSeconds / 60));
    return diffSeconds < 0 ? `${value}m ago` : `in ${value}m`;
  }
  const ranges: { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
    { unit: "year", seconds: 60 * 60 * 24 * 365 },
    { unit: "month", seconds: 60 * 60 * 24 * 30 },
    { unit: "week", seconds: 60 * 60 * 24 * 7 },
    { unit: "day", seconds: 60 * 60 * 24 },
    { unit: "hour", seconds: 60 * 60 },
    { unit: "minute", seconds: 60 },
    { unit: "second", seconds: 1 },
  ];
  const range =
    ranges.find((entry) => absSeconds >= entry.seconds) ||
    ranges[ranges.length - 1];
  if (!range) {
    return "now";
  }
  const value = Math.round(diffSeconds / range.seconds);
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  return formatter.format(value, range.unit);
}

export type RelativeTimeShortLabels = {
  now: string;
  minute: (count: number) => string;
  hour: (count: number) => string;
  day: (count: number) => string;
  week: (count: number) => string;
  month: (count: number) => string;
  year: (count: number) => string;
};

const defaultShortLabels: RelativeTimeShortLabels = {
  now: "now",
  minute: (count) => `${count}m`,
  hour: (count) => `${count}h`,
  day: (count) => `${count}d`,
  week: (count) => `${count}w`,
  month: (count) => `${count}mo`,
  year: (count) => `${count}y`,
};

export function formatRelativeTimeShort(
  timestamp: number,
  labels: RelativeTimeShortLabels = defaultShortLabels,
) {
  const now = Date.now();
  const absSeconds = Math.abs(Math.round((timestamp - now) / 1000));
  if (absSeconds < 60) {
    return labels.now;
  }
  if (absSeconds < 60 * 60) {
    return labels.minute(Math.max(1, Math.round(absSeconds / 60)));
  }
  if (absSeconds < 60 * 60 * 24) {
    return labels.hour(Math.max(1, Math.round(absSeconds / (60 * 60))));
  }
  if (absSeconds < 60 * 60 * 24 * 7) {
    return labels.day(Math.max(1, Math.round(absSeconds / (60 * 60 * 24))));
  }
  if (absSeconds < 60 * 60 * 24 * 30) {
    return labels.week(Math.max(1, Math.round(absSeconds / (60 * 60 * 24 * 7))));
  }
  if (absSeconds < 60 * 60 * 24 * 365) {
    return labels.month(Math.max(1, Math.round(absSeconds / (60 * 60 * 24 * 30))));
  }
  return labels.year(Math.max(1, Math.round(absSeconds / (60 * 60 * 24 * 365))));
}
