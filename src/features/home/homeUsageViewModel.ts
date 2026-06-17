import type {
  AccountSnapshot,
  LocalUsageDay,
  LocalUsageSnapshot,
  RateLimitSnapshot,
} from "../../types";
import { formatRelativeTime } from "../../utils/time";
import { getUsageLabels } from "../app/utils/usageLabels";
import {
  buildWindowCaption,
  formatAccountTypeLabel,
  formatCompactNumber,
  formatCount,
  formatCreditsBalance,
  formatDayCount,
  formatDayLabel,
  formatDuration,
  formatDurationCompact,
  formatPlanType,
  isUsageDayActive,
} from "./homeFormatters";
import type { HomeStatCard, UsageMetric } from "./homeTypes";
import { createTranslator, type Translator } from "@/i18n";

type HomeUsageViewModel = {
  accountCards: HomeStatCard[];
  accountMeta: string | null;
  updatedLabel: string | null;
  usageCards: HomeStatCard[];
  usageDays: LocalUsageDay[];
  usageInsights: HomeStatCard[];
};

export function buildHomeUsageViewModel({
  accountInfo,
  accountRateLimits,
  language,
  localUsageSnapshot,
  t,
  usageMetric,
  usageShowRemaining,
}: {
  accountInfo: AccountSnapshot | null;
  accountRateLimits: RateLimitSnapshot | null;
  language?: string;
  localUsageSnapshot: LocalUsageSnapshot | null;
  t?: Translator;
  usageMetric: UsageMetric;
  usageShowRemaining: boolean;
}): HomeUsageViewModel {
  const tr: Translator = t ?? createTranslator("system").t;

  const label = {
    today: tr((messages) => messages.home.usage.labels.today),
    last7Days: tr((messages) => messages.home.usage.labels.last7Days),
    last30Days: tr((messages) => messages.home.usage.labels.last30Days),
    cacheHitRate: tr((messages) => messages.home.usage.labels.cacheHitRate),
    cachedTokens: tr((messages) => messages.home.usage.labels.cachedTokens),
    avgPerRun: tr((messages) => messages.home.usage.labels.avgPerRun),
    peakDay: tr((messages) => messages.home.usage.labels.peakDay),
    runs: tr((messages) => messages.home.usage.labels.runs),
    avgPerActiveDay: tr((messages) => messages.home.usage.labels.avgPerActiveDay),
    longestStreak: tr((messages) => messages.home.usage.labels.longestStreak),
    activeDays: tr((messages) => messages.home.usage.labels.activeDays),
    sessionLeft: tr((messages) => messages.home.usage.labels.sessionLeft),
    sessionUsage: tr((messages) => messages.home.usage.labels.sessionUsage),
    weeklyLeft: tr((messages) => messages.home.usage.labels.weeklyLeft),
    weeklyUsage: tr((messages) => messages.home.usage.labels.weeklyUsage),
    credits: tr((messages) => messages.home.usage.labels.credits),
    plan: tr((messages) => messages.home.usage.labels.plan),
  };
  const suffix = {
    tokens: tr((messages) => messages.home.usage.suffixes.tokens),
    saved: tr((messages) => messages.home.usage.suffixes.saved),
    agentTime: tr((messages) => messages.home.usage.suffixes.agentTime),
    runs: tr((messages) => messages.home.usage.suffixes.runs),
    credits: tr((messages) => messages.home.usage.suffixes.credits),
  };

  const usageTotals = localUsageSnapshot?.totals ?? null;
  const usageDays = localUsageSnapshot?.days ?? [];
  const latestUsageDay = usageDays[usageDays.length - 1] ?? null;
  const last7Days = usageDays.slice(-7);
  const last7Tokens = last7Days.reduce((total, day) => total + day.totalTokens, 0);
  const last7Input = last7Days.reduce((total, day) => total + day.inputTokens, 0);
  const last7Cached = last7Days.reduce(
    (total, day) => total + day.cachedInputTokens,
    0,
  );
  const last7AgentMs = last7Days.reduce(
    (total, day) => total + (day.agentTimeMs ?? 0),
    0,
  );
  const last30AgentMs = usageDays.reduce(
    (total, day) => total + (day.agentTimeMs ?? 0),
    0,
  );
  const averageDailyAgentMs =
    last7Days.length > 0 ? Math.round(last7AgentMs / last7Days.length) : 0;
  const last7AgentRuns = last7Days.reduce(
    (total, day) => total + (day.agentRuns ?? 0),
    0,
  );
  const last30AgentRuns = usageDays.reduce(
    (total, day) => total + (day.agentRuns ?? 0),
    0,
  );
  const averageTokensPerRun =
    last7AgentRuns > 0 ? Math.round(last7Tokens / last7AgentRuns) : null;
  const averageRunDurationMs =
    last7AgentRuns > 0 ? Math.round(last7AgentMs / last7AgentRuns) : null;
  const last7ActiveDays = last7Days.filter(isUsageDayActive).length;
  const last30ActiveDays = usageDays.filter(isUsageDayActive).length;
  const averageActiveDayAgentMs =
    last7ActiveDays > 0 ? Math.round(last7AgentMs / last7ActiveDays) : null;
  const peakAgentDay = usageDays.reduce<
    | { day: string; agentTimeMs: number }
    | null
  >((best, day) => {
    const value = day.agentTimeMs ?? 0;
    if (value <= 0) {
      return best;
    }
    if (!best || value > best.agentTimeMs) {
      return { day: day.day, agentTimeMs: value };
    }
    return best;
  }, null);

  let longestStreak = 0;
  let runningStreak = 0;
  for (const day of usageDays) {
    if (isUsageDayActive(day)) {
      runningStreak += 1;
      longestStreak = Math.max(longestStreak, runningStreak);
    } else {
      runningStreak = 0;
    }
  }

  const usageCards: HomeStatCard[] =
    usageMetric === "tokens"
      ? [
          {
            label: label.today,
            value: formatCompactNumber(latestUsageDay?.totalTokens ?? 0),
            suffix: suffix.tokens,
            caption: latestUsageDay
              ? `${formatDayLabel(latestUsageDay.day, language)} · ${formatCount(
                  latestUsageDay.inputTokens,
                  language,
                )} in / ${formatCount(latestUsageDay.outputTokens, language)} out`
              : tr((messages) => messages.home.usage.captions.latestAvailableDay),
          },
          {
            label: label.last7Days,
            value: formatCompactNumber(usageTotals?.last7DaysTokens ?? last7Tokens),
            suffix: suffix.tokens,
            caption: tr((messages) => messages.home.usage.captions.averagePerDay, {
              value: formatCompactNumber(usageTotals?.averageDailyTokens),
            }),
          },
          {
            label: label.last30Days,
            value: formatCompactNumber(usageTotals?.last30DaysTokens ?? last7Tokens),
            suffix: suffix.tokens,
            caption: tr((messages) => messages.home.usage.captions.total, {
              value: formatCount(usageTotals?.last30DaysTokens ?? last7Tokens, language),
            }),
          },
          {
            label: label.cacheHitRate,
            value: usageTotals
              ? `${usageTotals.cacheHitRatePercent.toFixed(1)}%`
              : "--",
            caption: tr((messages) => messages.home.usage.captions.last7Days),
          },
          {
            label: label.cachedTokens,
            value: formatCompactNumber(last7Cached),
            suffix: suffix.saved,
            caption:
              last7Input > 0
                ? tr((messages) => messages.home.usage.captions.promptTokenPercent, {
                    percent: ((last7Cached / last7Input) * 100).toFixed(1),
                  })
                : tr((messages) => messages.home.usage.captions.last7Days),
          },
          {
            label: label.avgPerRun,
            value:
              averageTokensPerRun === null
                ? "--"
                : formatCompactNumber(averageTokensPerRun),
            suffix: suffix.tokens,
            caption:
              last7AgentRuns > 0
                ? tr((messages) => messages.home.usage.captions.runsInLast7Days, {
                    count: formatCount(last7AgentRuns, language),
                  })
                : tr((messages) => messages.home.usage.captions.noRunsYet),
          },
          {
            label: label.peakDay,
            value: formatDayLabel(usageTotals?.peakDay, language),
            caption: `${formatCompactNumber(usageTotals?.peakDayTokens)} ${suffix.tokens}`,
          },
        ]
      : [
          {
            label: label.last7Days,
            value: formatDurationCompact(last7AgentMs),
            suffix: suffix.agentTime,
            caption: tr((messages) => messages.home.usage.captions.averagePerDay, {
              value: formatDurationCompact(averageDailyAgentMs),
            }),
          },
          {
            label: label.last30Days,
            value: formatDurationCompact(last30AgentMs),
            suffix: suffix.agentTime,
            caption: tr((messages) => messages.home.usage.captions.total, {
              value: formatDuration(last30AgentMs),
            }),
          },
          {
            label: label.runs,
            value: formatCount(last7AgentRuns, language),
            suffix: suffix.runs,
            caption: tr((messages) => messages.home.usage.captions.last30Runs, {
              count: formatCount(last30AgentRuns, language),
            }),
          },
          {
            label: label.avgPerRun,
            value: formatDurationCompact(averageRunDurationMs),
            caption:
              last7AgentRuns > 0
                ? tr((messages) => messages.home.usage.captions.acrossRuns, {
                    count: formatCount(last7AgentRuns, language),
                  })
                : tr((messages) => messages.home.usage.captions.noRunsYet),
          },
          {
            label: label.avgPerActiveDay,
            value: formatDurationCompact(averageActiveDayAgentMs),
            caption:
              last7ActiveDays > 0
                ? tr((messages) => messages.home.usage.captions.activeDaysInLast7, {
                    count: formatCount(last7ActiveDays, language),
                  })
                : tr((messages) => messages.home.usage.captions.noActiveDaysYet),
          },
          {
            label: label.peakDay,
            value: formatDayLabel(peakAgentDay?.day ?? null, language),
            caption: `${formatDurationCompact(
              peakAgentDay?.agentTimeMs ?? 0,
            )} ${suffix.agentTime}`,
          },
        ];

  const usageInsights = [
    {
      label: label.longestStreak,
      value: longestStreak > 0 ? formatDayCount(longestStreak, tr) : "--",
      caption:
        longestStreak > 0
          ? tr((messages) => messages.home.usage.captions.acrossCurrentRange)
          : tr((messages) => messages.home.usage.captions.noActiveStreakYet),
      compact: true,
    },
    {
      label: label.activeDays,
      value: last7Days.length > 0 ? `${last7ActiveDays} / ${last7Days.length}` : "--",
      caption:
        usageDays.length > 0
          ? tr((messages) => messages.home.usage.captions.currentRange, {
              active: last30ActiveDays,
              total: usageDays.length,
            })
          : tr((messages) => messages.home.usage.captions.noActivityYet),
      compact: true,
    },
  ] satisfies HomeStatCard[];

  const usagePercentLabels = getUsageLabels(accountRateLimits, usageShowRemaining);
  const planLabel = formatPlanType(accountRateLimits?.planType ?? accountInfo?.planType);
  const creditsBalance = formatCreditsBalance(accountRateLimits?.credits?.balance);
  const accountCards: HomeStatCard[] = [];

  if (usagePercentLabels.sessionPercent !== null) {
    accountCards.push({
      label: usageShowRemaining ? label.sessionLeft : label.sessionUsage,
      value: `${usagePercentLabels.sessionPercent}%`,
      caption: buildWindowCaption(
        usagePercentLabels.sessionResetLabel,
        accountRateLimits?.primary?.windowDurationMins,
        tr((messages) => messages.home.usage.captions.currentWindow),
        tr,
      ),
    });
  }

  if (usagePercentLabels.showWeekly && usagePercentLabels.weeklyPercent !== null) {
    accountCards.push({
      label: usageShowRemaining ? label.weeklyLeft : label.weeklyUsage,
      value: `${usagePercentLabels.weeklyPercent}%`,
      caption: buildWindowCaption(
        usagePercentLabels.weeklyResetLabel,
        accountRateLimits?.secondary?.windowDurationMins,
        tr((messages) => messages.home.usage.captions.longerWindow),
        tr,
      ),
    });
  }

  if (accountRateLimits?.credits?.hasCredits) {
    accountCards.push(
      accountRateLimits.credits.unlimited
        ? {
            label: label.credits,
            value: tr((messages) => messages.home.usage.values.unlimited),
            caption: tr((messages) => messages.home.usage.captions.availableBalance),
          }
        : {
            label: label.credits,
            value: creditsBalance ?? "--",
            suffix: creditsBalance ? suffix.credits : null,
            caption: tr((messages) => messages.home.usage.captions.availableBalance),
          },
    );
  }

  if (planLabel) {
    accountCards.push({
      label: label.plan,
      value: planLabel,
      caption: formatAccountTypeLabel(accountInfo?.type, tr),
    });
  }

  return {
    accountCards,
    accountMeta: accountInfo?.email ?? null,
    updatedLabel: localUsageSnapshot
      ? tr((messages) => messages.home.usage.updated, {
          time: formatRelativeTime(
            localUsageSnapshot.updatedAt,
            language,
            tr((messages) => messages.time.now),
          ),
        })
      : null,
    usageCards,
    usageDays,
    usageInsights,
  };
}
