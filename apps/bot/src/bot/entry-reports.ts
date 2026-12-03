import { tgActor } from "@tgbox/core";
import { getEntryReportNotice, handleEntryReportBatch } from "@tgbox/db";
import { Composer, type Context } from "grammy";
import type { App } from "./app.ts";

export function entryReports(app: App) {
  const composer = new Composer<Context>();
  composer.callbackQuery(/^er:/, async (ctx) => {
    if (!(await app.isAdmin(ctx))) {
      await ctx.answerCallbackQuery({ text: "无权限", show_alert: true });
      return;
    }
    const match = /^er:([rd]):([0-9a-f-]{36})$/.exec(ctx.callbackQuery.data);
    const notice = match?.[2] ? await getEntryReportNotice(app.db, match[2], app.now()) : null;
    // Bind each copy to its original recipient; forwarded/inline copies cannot act on it.
    if (!notice || String(ctx.chat?.id) !== notice.chat_id) {
      await ctx.answerCallbackQuery({ text: "按钮已失效，请到后台查看", show_alert: true });
      return;
    }
    const changed = await handleEntryReportBatch(app.db, {
      subject: notice.subject_key,
      through: notice.through_seq,
      status: match?.[1] === "r" ? "resolved" : "dismissed",
      actor: tgActor(ctx.from.id),
      resolution: match?.[1] === "r" ? "管理员通过机器人标记已解决" : "管理员通过机器人忽略反馈",
      now: app.now(),
    });
    // Persist before answering/editing: Telegram failures cannot replay a state transition.
    await ctx.answerCallbackQuery({
      text: changed ? `已处理 ${changed} 条；发布状态未改变` : "本批已处理",
      show_alert: true,
    });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => {});
  });
  return composer;
}
