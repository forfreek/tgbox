import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EntryReportSettings } from "@tgbox/shared";
import { useId, useState } from "react";
import { Button } from "@/components/coss/ui/button.tsx";
import { Card } from "@/components/coss/ui/card.tsx";
import { Input } from "@/components/coss/ui/input.tsx";
import { Textarea } from "@/components/coss/ui/textarea.tsx";
import { SwitchRow } from "@/features/settings/fields.tsx";
import { $saveReportConfig, reportConfigOptions } from "@/functions/entry-reports.ts";

const quotas = [
  ["telegramDaily", "Telegram身份每日", 1, 100],
  ["anonymousDaily", "匿名会话每日", 1, 100],
  ["ipDaily", "单IP每日", 1, 1000],
  ["globalDaily", "全站每日", 1, 100000],
  ["cooldownMs", "同身份冷却毫秒", 1000, 86400000],
] as const;
const attempts = [
  ["ipPerMinute", "单IP每分钟请求", 1, 100],
  ["globalPerMinute", "全站每分钟请求", 1, 10000],
] as const;

export function ReportSettings() {
  const [message, setMessage] = useState("");
  const view = useQuery(reportConfigOptions());
  if (view.isPending) return <p role="status">正在读取配置…</p>;
  if (view.isError) return <p role="alert">配置读取失败，请重新打开页面。</p>;
  return (
    <>
      <SettingsForm key={view.data.version} view={view.data} report={setMessage} />
      <p role="status" className="text-sm">
        {message}
      </p>
    </>
  );
}
function SettingsForm({
  view,
  report: setMessage,
}: {
  view: {
    version: string;
    value: EntryReportSettings;
    readiness: { identity: boolean; turnstile: boolean };
  };
  report: (message: string) => void;
}) {
  const id = useId();
  const client = useQueryClient();
  const [enabled, setEnabled] = useState(view.value.enabled);
  const [turnstile, setTurnstile] = useState(view.value.turnstileEnabled);
  const save = useMutation({
    mutationFn: (value: EntryReportSettings) =>
      $saveReportConfig({ data: { value, expectedVersion: view.version } }),
    onSuccess: async (r) => {
      setMessage(
        r.ok
          ? "配置已保存"
          : r.error === "conflict"
            ? "配置已被其他管理员更新，请重新读取后再保存"
            : r.error === "not_configured"
              ? "服务端密钥未就绪，配置未保存"
              : "配置无效，未保存",
      );
      await client.invalidateQueries({ queryKey: ["entry-reports", "config"] });
      await client.invalidateQueries({ queryKey: ["audit"] });
    },
    onError: () => setMessage("保存失败，请稍后重试"),
  });
  return (
    <Card className="gap-4 p-5">
      <h2 className="font-semibold">功能设置</h2>
      <p className="text-muted-foreground text-sm">
        关闭验证码仍执行身份、IP、全站限额和冷却。每日限额按滚动24小时计算；请求限额按固定分钟计算。保存只使用本次输入，不自动增加额度。
      </p>
      <p className="text-muted-foreground text-sm">
        管理端密钥检查：反馈{view.readiness.identity ? "已配置" : "未就绪"}，验证码
        {view.readiness.turnstile ? "已配置" : "未就绪"}
        。网站端也须配置匹配的密钥，真实可用性在发布验收时确认。
      </p>
      <form
        aria-label="失效反馈配置"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const numbers = (fields: readonly (readonly [string, string, number, number])[]) =>
            fields.every(([key]) => !String(f.get(key) ?? "").trim())
              ? null
              : Object.fromEntries(fields.map(([key]) => [key, Number(f.get(key))]));
          const parsed = EntryReportSettings.safeParse({
            enabled,
            turnstileEnabled: turnstile,
            sitekey: String(f.get("sitekey") ?? "").trim(),
            origins: String(f.get("origins") ?? "")
              .split(/\s+/)
              .filter(Boolean),
            limits: numbers(quotas),
            attempts: numbers(attempts),
          });
          if (!parsed.success) {
            setMessage("请检查完整限额、安全范围、HTTPS来源和验证码站点密钥");
            return;
          }
          save.mutate(parsed.data);
        }}
      >
        <fieldset disabled={save.isPending} className="grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">反馈功能与独立限额</legend>
          <SwitchRow label="允许提交失效反馈" checked={enabled} onChange={setEnabled} />
          <SwitchRow label="启用Cloudflare验证码" checked={turnstile} onChange={setTurnstile} />
          <label htmlFor={`${id}-sitekey`} className="grid gap-2 text-sm">
            验证码站点密钥（公开）
            <Input
              id={`${id}-sitekey`}
              name="sitekey"
              maxLength={200}
              defaultValue={view.value.sitekey}
              required={turnstile}
            />
          </label>
          <label htmlFor={`${id}-origins`} className="grid gap-2 text-sm">
            允许来源（每行一个HTTPS源）
            <Textarea
              id={`${id}-origins`}
              name="origins"
              defaultValue={view.value.origins.join("\n")}
              required={enabled}
            />
          </label>
          {[...quotas, ...attempts].map(([key, label, min, max]) => (
            <label key={key} htmlFor={`${id}-${key}`} className="grid gap-2 text-sm">
              {label}
              <Input
                id={`${id}-${key}`}
                name={key}
                type="number"
                step={1}
                min={min}
                max={max}
                required={enabled}
                defaultValue={
                  (view.value.limits as Record<string, number> | null)?.[key] ??
                  (view.value.attempts as Record<string, number> | null)?.[key] ??
                  ""
                }
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit">{save.isPending ? "保存中…" : "保存配置"}</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => client.invalidateQueries({ queryKey: ["entry-reports", "config"] })}
            >
              重新读取配置
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  );
}
