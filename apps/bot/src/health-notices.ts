import {
  claimHealthNotice,
  dueHealthNotices,
  finishHealthNotice,
  type HealthNotice,
  prepareHealthNotices,
  pruneHealthNotices,
} from "@tgbox/db";
import { healthReasonLabels, reviewRecipients } from "@tgbox/shared";
import { Api, GrammyError } from "grammy";
import type { App } from "./bot/index.ts";

/** Settings, prune, prepare, list, two (claim + Telegram + ack), optional 429 pause write. */
export const HEALTH_NOTICE_BUDGET = 11;

export function healthNoticeText(n: HealthNotice, adminUrl: string) {
  const time = (at: number) =>
    `${new Date(at + 8 * 3_600_000).toISOString().slice(0, 19).replace("T", " ")}（北京时间）`;
  const source = n.subject.startsWith("health_source_v1:");
  const title =
    n.state === "accessible"
      ? source
        ? "检查来源恢复"
        : "公开页面恢复可识别"
      : source
        ? "检查来源持续异常"
        : n.state === "identity_review"
          ? "条目身份或类型待复核"
          : "条目持续无法确认";
  const target = source
    ? n.subject.slice("health_source_v1:".length)
    : `@${n.binding.split(":")[0]}`;
  const reason = source
    ? n.state === "accessible"
      ? "检查来源恢复正常解析"
      : "检查来源连续失败"
    : (healthReasonLabels[n.reason as keyof typeof healthReasonLabels] ?? "需人工复核");
  return [
    title,
    target,
    `原因：${reason}`,
    `首次观察：${time(n.first_at)}`,
    `最近观察：${time(n.last_at)}`,
    `事件：${n.event_id}`,
    source
      ? "本通知涉及抓取来源，不代表条目失效。"
      : "仅为公开网页诊断，不代表机器人功能已验证；条目发布状态未改变。",
    adminUrl
      ? `后台：${adminUrl.replace(/\/$/, "")}/entries${source ? "" : `?q=${encodeURIComponent(n.binding.split(":")[0] ?? "")}`}`
      : "请在管理后台条目列表复核。",
  ].join("\n");
}

export async function runHealthNotices(app: App, available: number, clock = Date.now) {
  const tally = { subrequests: 0, sent: 0, failed: 0, deferred: false };
  if (available < HEALTH_NOTICE_BUDGET) return { ...tally, deferred: true };
  const { chatIds } = reviewRecipients((await app.settings()).bot, app.env);
  tally.subrequests++;
  if (!chatIds.length) {
    console.error("health notice recipients missing");
    return { ...tally, deferred: true };
  }
  await pruneHealthNotices(app.db, clock());
  tally.subrequests++;
  await prepareHealthNotices(app.db, chatIds);
  tally.subrequests++;
  const rows = await dueHealthNotices(app.db, chatIds, clock());
  tally.subrequests++;
  const api = new Api(app.env.BOT_TOKEN, { fetch: app.fetch, timeoutSeconds: 10 });
  for (const notice of rows) {
    const token = crypto.randomUUID();
    const claim = await claimHealthNotice(app.db, notice, clock(), token);
    tally.subrequests++;
    if (!claim) continue;
    let failure: { retryAt: number; code: string; pauseUntil?: number } | undefined;
    try {
      tally.subrequests++;
      await api.sendMessage(notice.chat_id, healthNoticeText(notice, app.env.ADMIN_URL ?? ""), {
        link_preview_options: { is_disabled: true },
      });
      tally.sent++;
    } catch (error) {
      // Do not log Telegram request objects, which can include the bot token.
      const retryAfter = error instanceof GrammyError ? (error.parameters.retry_after ?? 0) : 0;
      const delay = Math.max(
        retryAfter * 1000,
        Math.min(21_600_000, 60_000 * 2 ** Math.min(claim.attempts, 9)),
      );
      failure = {
        retryAt: clock() + delay,
        code: error instanceof GrammyError ? `telegram_${error.error_code}` : "transport_error",
        ...(error instanceof GrammyError && error.error_code === 429
          ? { pauseUntil: clock() + delay }
          : {}),
      };
      tally.failed++;
    }
    // An acknowledgement failure leaves the lease in place; do not count that as a Telegram
    // rejection. A crash after Telegram accepts can duplicate this event on retry (at least once).
    await finishHealthNotice(app.db, notice, token, clock(), failure);
    tally.subrequests++;
    if (failure?.pauseUntil !== undefined) {
      tally.subrequests++;
      break;
    }
  }
  return tally;
}
