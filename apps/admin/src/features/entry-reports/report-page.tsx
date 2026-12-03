import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReportGroup, ReportStatus } from "@tgbox/db";
import { useId, useState } from "react";
import { Button } from "@/components/coss/ui/button.tsx";
import { Card } from "@/components/coss/ui/card.tsx";
import { Textarea } from "@/components/coss/ui/textarea.tsx";
import {
  $handleReports,
  reportDetailsOptions,
  reportGroupsOptions,
} from "@/functions/entry-reports.ts";
import { ReportSettings } from "./report-settings.tsx";

const labels = { pending: "待处理", resolved: "已解决", dismissed: "已忽略" } as const;
const reasons: Record<string, string> = {
  unreachable: "无法打开",
  gone: "已删除或不存在",
  changed: "内容或账号已变化",
  other: "其他",
};
const time = (at: number) =>
  new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    dateStyle: "short",
    timeStyle: "short",
  }).format(at);
function Pages({
  before,
  next,
  back,
  forward,
}: {
  before: number | undefined;
  next: number | null;
  back: () => void;
  forward: () => void;
}) {
  return (
    <nav aria-label="反馈分页" className="flex gap-2">
      <Button variant="outline" disabled={!before} onClick={back}>
        上一页
      </Button>
      <Button variant="outline" disabled={next === null} onClick={forward}>
        下一页
      </Button>
    </nav>
  );
}
export function ReportPage() {
  const [tab, setTab] = useState<ReportStatus>("pending");
  const [config, setConfig] = useState(false);
  const [cursors, setCursors] = useState<(number | undefined)[]>([undefined]);
  const [selected, setSelected] = useState<ReportGroup | null>(null);
  const client = useQueryClient();
  const before = cursors.at(-1);
  const list = useQuery(reportGroupsOptions(tab, before));
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(labels) as ReportStatus[]).map((s) => (
          <Button
            key={s}
            variant={!config && tab === s ? "default" : "outline"}
            onClick={() => {
              setConfig(false);
              setTab(s);
              setCursors([undefined]);
              setSelected(null);
            }}
          >
            {labels[s]}
          </Button>
        ))}
        <Button variant={config ? "default" : "outline"} onClick={() => setConfig(true)}>
          功能设置
        </Button>
        <Button
          variant="ghost"
          onClick={() => client.invalidateQueries({ queryKey: ["entry-reports"] })}
        >
          刷新反馈
        </Button>
      </div>
      {config ? (
        <ReportSettings />
      ) : (
        <>
          <p className="text-muted-foreground text-sm">
            报告按条目合并，累计次数不等于失效事实。处理反馈只记录复核结果，条目发布状态请在条目管理中决定。时间均为北京时间。
          </p>
          {list.isPending ? (
            <p role="status">正在读取反馈…</p>
          ) : list.isError ? (
            <p role="alert">反馈读取失败，请刷新重试。</p>
          ) : (
            <>
              <section
                aria-label="失效反馈汇总"
                // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users must be able to scroll this named table region.
                tabIndex={0}
                className="max-h-[60vh] overflow-auto rounded-xl border focus-visible:outline-2 focus-visible:outline-ring"
              >
                <table className="w-full border-separate border-spacing-0 text-left text-sm">
                  <caption className="sr-only">失效反馈汇总</caption>
                  <thead className="sticky top-0 z-10 bg-background">
                    <tr>
                      {[
                        "条目",
                        "累计 / 待处理",
                        "来源（网页 / Mini App）",
                        "最近报告",
                        "处理状态",
                        "操作",
                      ].map((t) => (
                        <th key={t} scope="col" className="whitespace-nowrap border-b p-3">
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {list.data.rows.map((g) => (
                      <tr key={g.subject_key}>
                        <th
                          scope="row"
                          className="sticky left-0 max-w-56 border-b bg-background p-3 font-medium"
                        >
                          <span className="block break-words">{g.title}</span>
                          <span className="text-muted-foreground">@{g.username}</span>
                        </th>
                        <td className="border-b p-3">
                          {g.reports} /{" "}
                          <span className="text-amber-600 dark:text-amber-400">{g.pending}</span>
                        </td>
                        <td className="whitespace-nowrap border-b p-3">
                          {g.web} / {g.miniapp}
                        </td>
                        <td className="whitespace-nowrap border-b p-3">{time(g.latest_at)}</td>
                        <td className="whitespace-nowrap border-b p-3">
                          已解决 {g.resolved} · 已忽略 {g.dismissed}
                        </td>
                        <td className="border-b p-3">
                          <Button variant="outline" onClick={() => setSelected(g)}>
                            查看 @{g.username}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!list.data.rows.length && <p className="p-5">暂无反馈</p>}
              </section>
              <Pages
                before={before}
                next={list.data.next}
                back={() => setCursors((c) => c.slice(0, -1))}
                forward={() => setCursors((c) => [...c, list.data.next ?? undefined])}
              />
            </>
          )}
          {selected && (
            <Details
              key={`${selected.subject_key}:${selected.through_seq}`}
              group={selected}
              close={() => setSelected(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
function Details({ group, close }: { group: ReportGroup; close: () => void }) {
  const resolutionId = useId();
  const [cursors, setCursors] = useState<(number | undefined)[]>([undefined]);
  const [message, setMessage] = useState("");
  const [resolution, setResolution] = useState("");
  const client = useQueryClient();
  const before = cursors.at(-1);
  const details = useQuery(reportDetailsOptions(group.subject_key, before));
  const handle = useMutation({
    mutationFn: (status: "resolved" | "dismissed") =>
      $handleReports({
        data: { subject: group.subject_key, through: group.through_seq, status, resolution },
      }),
    onSuccess: async (r) => {
      setMessage(
        r.changed
          ? `已处理 ${r.changed} 条；剩余报告请刷新后继续处理`
          : "本批已由管理员处理，请刷新查看",
      );
      await Promise.all([
        client.invalidateQueries({ queryKey: ["entry-reports"] }),
        client.invalidateQueries({ queryKey: ["audit"] }),
      ]);
    },
    onError: () => setMessage("处理失败，请刷新查看实际状态后重试"),
  });
  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">反馈详情 · @{group.username}</h2>
        <Button variant="ghost" onClick={close}>
          关闭详情
        </Button>
      </div>
      {details.isPending ? (
        <p role="status">正在读取详情…</p>
      ) : details.isError ? (
        <p role="alert">详情读取失败，请刷新。</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            通知：
            {details.data.notices
              .map(
                (n) =>
                  `${({ sent: "已发送", retry: "等待重试", failed: "发送失败", uncertain: "结果不明，已停止重发", sending: "发送中或中断，请核查" } as Record<string, string>)[n.status]} ${n.copies}份`,
              )
              .join("；") || "待调度或未配置接收人"}
          </p>
          <ul className="grid gap-3">
            {details.data.rows.map((r) => (
              <li key={r.id} className="min-w-0 rounded-xl border p-3 text-sm">
                <p>
                  {labels[r.status]} · {reasons[r.reason] ?? r.reason} ·{" "}
                  {r.source === "web" ? "网页" : "Mini App"} · {time(r.created_at)}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words">{r.note || "未填写说明"}</p>
                {r.handled_by && (
                  <p className="mt-2 whitespace-pre-wrap break-words text-muted-foreground">
                    {r.handled_by} · {r.handled_at && time(r.handled_at)} · {r.resolution}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <Pages
            before={before}
            next={details.data.next}
            back={() => setCursors((c) => c.slice(0, -1))}
            forward={() => setCursors((c) => [...c, details.data.next ?? undefined])}
          />
        </>
      )}
      <form aria-label="处理失效反馈" onSubmit={(e) => e.preventDefault()}>
        <fieldset disabled={handle.isPending || !details.data} className="grid gap-3">
          <legend className="mb-2 text-sm">
            处理截至打开时的待处理报告（每次最多100条），不改变条目发布状态。
          </legend>
          <label htmlFor={resolutionId} className="grid gap-2 text-sm">
            处理说明
            <Textarea
              id={resolutionId}
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              maxLength={500}
              required
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={!resolution.trim()}
              onClick={() => handle.mutate("resolved")}
            >
              标记已解决
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!resolution.trim()}
              onClick={() => handle.mutate("dismissed")}
            >
              忽略反馈
            </Button>
          </div>
        </fieldset>
      </form>
      <p role="status" className="text-sm">
        {message}
      </p>
    </Card>
  );
}
