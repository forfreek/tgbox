import {
  claimEntryReportNotice,
  entryReportNoticeSummary,
  finishEntryReportNotice,
} from "@tgbox/db";
import { reviewRecipients } from "@tgbox/shared";
import { Api, GrammyError } from "grammy";
import type { App } from "./bot/index.ts";

/** Settings + one claim + one snapshot read + send + ack; at most two recipients per tick. */
export const REPORT_NOTICE_BUDGET = 9;
export async function runEntryReportNotices(app: App, available: number, clock = Date.now) {
  const result = { subrequests: 0, sent: 0, failed: 0 };
  if (available < REPORT_NOTICE_BUDGET) return result;
  const { chatIds } = reviewRecipients((await app.settings()).bot, app.env);
  result.subrequests++;
  const api = new Api(app.env.BOT_TOKEN, { fetch: app.fetch, timeoutSeconds: 8 });
  // Rotate a bounded slice, so private-copy mode does not permanently starve later admins.
  const start = chatIds.length ? Math.floor(clock() / 300_000) % chatIds.length : 0;
  for (let i = 0; i < Math.min(2, chatIds.length); i++) {
    const chatId = chatIds[(start + i) % chatIds.length];
    if (!chatId) continue;
    const notice = await claimEntryReportNotice(app.db, chatId, clock());
    result.subrequests++;
    if (!notice) continue;
    const latest = await entryReportNoticeSummary(app.db, notice.subject_key);
    result.subrequests++;
    if (!latest?.pending) {
      await finishEntryReportNotice(app.db, notice.token, "failed", clock());
      result.subrequests++;
      continue;
    }
    let state: "sent" | "retry" | "failed" | "uncertain" = "sent";
    let retryAt = clock() + 3_600_000;
    try {
      result.subrequests++;
      await api.sendMessage(
        notice.chat_id,
        [
          "⚠️ 内容失效反馈 · 待人工复核",
          latest.title.slice(0, 200),
          `@${latest.username}`,
          `累计 ${latest.reports} 次 · 待处理 ${latest.pending} · 网页 ${latest.web} / Mini App ${latest.miniapp}`,
          `报告已合并；本批编号 ${notice.through_seq}（按钮最多处理100条）`,
          "反馈原因、说明、累计次数及处理记录请在后台查看。条目发布状态未改变。",
          ...(app.env.ADMIN_URL
            ? [`后台：${app.env.ADMIN_URL.replace(/\/$/, "")}/entry-reports`]
            : []),
        ].join("\n"),
        {
          link_preview_options: { is_disabled: true },
          reply_markup: {
            inline_keyboard: [
              [
                { text: "已解决", callback_data: `er:r:${notice.token}` },
                { text: "忽略", callback_data: `er:d:${notice.token}` },
              ],
            ],
          },
        },
      );
      result.sent++;
    } catch (error) {
      result.failed++;
      // Only explicit 429 confirms rejection and is safely retryable. A timeout is ambiguous.
      if (error instanceof GrammyError && error.error_code === 429 && notice.attempts < 3) {
        state = "retry";
        retryAt = clock() + Math.max(60_000, (error.parameters.retry_after ?? 60) * 1000);
      } else state = error instanceof GrammyError ? "failed" : "uncertain";
    }
    await finishEntryReportNotice(app.db, notice.token, state, clock(), retryAt);
    result.subrequests++;
    if (state === "retry") break; // Respect a recipient/API rate limit for this invocation.
  }
  return result;
}
