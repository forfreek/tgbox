import type {
  EntryView,
  MemberPoint,
  RankItem,
  RankingsData,
  SiteData,
  SiteLocale,
} from "@tgbox/shared";
import { formatNumber } from "./format.ts";

/** Rows per ranking list (also the cap of each list in `/data/rankings.json`). */
export const RANK_LIMIT = 50;

const DAY_MS = 86_400_000;
// History points are sampled weekly while builds run more often, so a "week-old" point can be a few
// hours short of 7 days; one day of slack keeps the ranking from flickering empty on those builds.
export const WEEK_BASE_DAYS = 6;
export const MONTH_BASE_DAYS = 27;

export interface Growth {
  growth: number;
  /** Percent relative to the base point, one decimal; null when the base was 0. */
  growthPct: number | null;
}

function growthBaseline(history: MemberPoint[], now: Date, days: number) {
  const cutoff = now.getTime() - days * DAY_MS;
  return history.findLast((point) => Date.parse(point.t) <= cutoff);
}

/** Change of `members` against the latest history point at least `days` older than `now`. */
export function memberGrowth(
  members: number | null,
  history: MemberPoint[],
  now: Date,
  days: number,
): Growth | null {
  if (members === null) return null;
  const base = growthBaseline(history, now, days);
  if (!base) return null;
  const growth = members - base.members;
  const growthPct = base.members > 0 ? Math.round((growth / base.members) * 1000) / 10 : null;
  return { growth, growthPct };
}

export interface GrowthExample extends Growth {
  period: "weekly" | "monthly";
  entry: EntryView;
  baseline: MemberPoint;
  current: number;
  baselineAgeDays: number;
  baselineOlderThanPeriod: boolean;
}

/** At most one reproducible example per growth list, in its existing order. No ranking mutations. */
export function growthExamples(data: SiteData, rankings: RankingsData): GrowthExample[] {
  const now = new Date(rankings.generatedAt);
  if (!Number.isFinite(now.getTime()) || Date.parse(data.generatedAt) !== now.getTime()) return [];
  const entries = new Map(data.entries.map((entry) => [entry.username, entry]));
  const examples: GrowthExample[] = [];
  for (const [period, items, days, nominalDays] of [
    ["weekly", rankings.weeklyGrowth, WEEK_BASE_DAYS, 7],
    ["monthly", rankings.monthlyGrowth, MONTH_BASE_DAYS, 30],
  ] as const) {
    for (const item of items) {
      const entry = entries.get(item.username);
      if (!entry || entry.members === null || entry.members < 0) continue;
      const baseline = growthBaseline(entry.memberHistory, now, days);
      const growth = memberGrowth(entry.members, entry.memberHistory, now, days);
      if (
        !baseline ||
        baseline.members < 0 ||
        !growth ||
        growth.growth <= 0 ||
        item.kind !== entry.kind ||
        item.members !== entry.members ||
        item.growth !== growth.growth ||
        item.growthPct !== growth.growthPct
      )
        continue;
      const age = (now.getTime() - Date.parse(baseline.t)) / DAY_MS;
      examples.push({
        period,
        entry,
        baseline,
        current: entry.members,
        ...growth,
        baselineAgeDays: Math.round(age * 10) / 10,
        baselineOlderThanPeriod: age > nominalDays,
      });
      break;
    }
  }
  return examples;
}

function rankItem(entry: EntryView, growth: Growth | null): RankItem {
  return {
    username: entry.username,
    kind: entry.kind,
    title: entry.title,
    members: entry.members,
    growth: growth?.growth ?? null,
    growthPct: growth?.growthPct ?? null,
    listedAt: entry.listedAt,
    activityTier: entry.activityTier,
  };
}

function growthRanking(entries: EntryView[], now: Date, days: number): RankItem[] {
  return entries
    .map((entry) => rankItem(entry, memberGrowth(entry.members, entry.memberHistory, now, days)))
    .filter((item) => (item.growth ?? 0) > 0)
    .sort(
      (a, b) =>
        (b.growth ?? 0) - (a.growth ?? 0) ||
        (b.growthPct ?? 0) - (a.growthPct ?? 0) ||
        a.username.localeCompare(b.username),
    )
    .slice(0, RANK_LIMIT);
}

/**
 * Site-wide rankings (all kinds mixed) computed at build time from the snapshot. Ranks are by merit
 * only: promoted entries are not moved up. Newest and active rows carry the weekly growth, if any.
 */
export function buildRankings(data: SiteData, now: Date): RankingsData {
  const { entries } = data;
  const weekly = (entry: EntryView) =>
    rankItem(entry, memberGrowth(entry.members, entry.memberHistory, now, WEEK_BASE_DAYS));
  return {
    generatedAt: now.toISOString(),
    weeklyGrowth: growthRanking(entries, now, WEEK_BASE_DAYS),
    monthlyGrowth: growthRanking(entries, now, MONTH_BASE_DAYS),
    newest: [...entries]
      .sort((a, b) => b.listedAt.localeCompare(a.listedAt) || a.username.localeCompare(b.username))
      .slice(0, RANK_LIMIT)
      .map(weekly),
    // Only channels have a tier; dormant (0) entries don't belong in a "most active" list.
    active: entries
      .filter((entry) => (entry.activityTier ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.activityTier ?? 0) - (a.activityTier ?? 0) ||
          (b.members ?? -1) - (a.members ?? -1) ||
          a.username.localeCompare(b.username),
      )
      .slice(0, RANK_LIMIT)
      .map(weekly),
  };
}

/** "+1,234 (+5.2%)"; the percent is left out when unknown. */
export function formatGrowth(growth: number, growthPct: number | null, locale: SiteLocale) {
  const sign = (value: number) => (value > 0 ? "+" : "");
  const count = `${sign(growth)}${formatNumber(growth, locale)}`;
  return growthPct === null ? count : `${count} (${sign(growthPct)}${growthPct}%)`;
}

/** Presentation diagnostics reuse the same baseline selection as the ranking calculation. */
export function growthCoverage(entries: EntryView[], now: Date, days: number) {
  const coverage = {
    total: entries.length,
    missingCurrent: 0,
    missingBaseline: 0,
    comparable: 0,
    positive: 0,
  };
  for (const entry of entries) {
    if (entry.members === null) {
      coverage.missingCurrent++;
      continue;
    }
    const growth = memberGrowth(entry.members, entry.memberHistory, now, days);
    if (growth === null) {
      coverage.missingBaseline++;
      continue;
    }
    coverage.comparable++;
    if (growth.growth > 0) coverage.positive++;
  }
  return coverage;
}

export function defaultRankTab(rankings: RankingsData): "weekly" | "newest" {
  return rankings.weeklyGrowth.length > 0 ? "weekly" : "newest";
}

export function growthEmptyReason(coverage: ReturnType<typeof growthCoverage>) {
  if (coverage.total === 0) return "noEntries";
  if (coverage.missingCurrent === coverage.total) return "noCurrent";
  if (coverage.comparable === 0) return "noBaseline";
  return "noPositive";
}
