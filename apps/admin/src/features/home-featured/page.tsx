import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  defaultFeaturedConfig,
  type FeaturedConfig,
  type FeaturedPayload,
  FeaturedRuleInput,
} from "@tgbox/shared";
import { BadgeCheckIcon } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/coss/ui/avatar.tsx";
import { Badge } from "@/components/coss/ui/badge.tsx";
import { Button } from "@/components/coss/ui/button.tsx";
import {
  Card,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/components/coss/ui/card.tsx";
import { Empty } from "@/components/coss/ui/empty.tsx";
import { Field, FieldLabel } from "@/components/coss/ui/field.tsx";
import { Input } from "@/components/coss/ui/input.tsx";
import { Skeleton } from "@/components/coss/ui/skeleton.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/coss/ui/table.tsx";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/coss/ui/tabs.tsx";
import { toastManager } from "@/components/coss/ui/toast.tsx";
import { OptionSelect } from "@/features/entries/option-select.tsx";
import { SwitchRow } from "@/features/settings/fields.tsx";
import {
  $featuredAdminChange,
  $featuredAdminPreview,
  $featuredAdminPublish,
  $featuredAdminRead,
} from "@/functions/home-featured.ts";
import { editNumber, numberFields, numberValue, validateDraft } from "./form.ts";

type State = Extract<Awaited<ReturnType<typeof $featuredAdminRead>>, { kind: "state" }>;
type Preview = Awaited<ReturnType<typeof $featuredAdminPreview>>;
type Locale = "zh" | "zh-hant" | "en";
const languages = [
  { value: "zh", label: "简体中文" },
  { value: "zh-hant", label: "繁體中文" },
  { value: "en", label: "English" },
];
const keys = ["homeFeatured"] as const;
const kindNames = {
  zh: { channel: "频道", bot: "机器人", group: "群组" },
  "zh-hant": { channel: "頻道", bot: "機器人", group: "群組" },
  en: { channel: "Channel", bot: "Bot", group: "Group" },
};
const publishMessages = {
  kv_written: "KV 写入已确认，等待各地传播",
  disabled: "运行开关未开启，尚未发布",
  busy: "已有任务执行或版本已变化，请刷新状态后重试",
  stale: "配置已变化，请刷新状态后重试",
  failed: "发布失败，请检查状态后重试",
};
const stateOptions = {
  queryKey: [...keys, "state"],
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    $featuredAdminRead({ data: { kind: "state" }, signal }),
  refetchOnWindowFocus: false,
  retry: false,
};
const statusNames: Record<string, string> = {
  saved: "配置已保存，等待发布",
  generating: "正在生成",
  generated: "已生成，等待写入",
  kv_written: "KV 写入已确认，等待各地传播",
  failed: "发布失败，请重试或检查运行状态",
};
const time = (value: number | null) =>
  value ? new Date(value).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }) : "暂无记录";
function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">{children}</CardPanel>
    </Card>
  );
}
export function HomeFeaturedPage() {
  const read = useQuery(stateOptions);
  if (read.isPending || read.isFetching) return <Skeleton className="h-72 rounded-2xl" />;
  if (read.isError || read.data.kind !== "state")
    return (
      <Panel title="首页精选暂时无法加载">
        <p role="alert">{read.error?.message ?? "状态无效"}</p>
        <Button onClick={() => read.refetch()}>重试加载</Button>
      </Panel>
    );
  return <Editor key={read.data.revision} state={read.data} />;
}
function Editor({ state }: { state: State }) {
  const client = useQueryClient();
  const [draft, setDraft] = useState<FeaturedConfig>(() => structuredClone(state.config));
  const [notice, setNotice] = useState("");
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const lock = useRef(false);
  const [preview, setPreview] = useState<{ value: Preview; fingerprint: string } | null>(null);
  const [locale, setLocale] = useState<Locale>("zh");
  const [device, setDevice] = useState("desktop");
  const [theme, setTheme] = useState("light");
  const [confirmPublish, setConfirmPublish] = useState<"refresh" | "rotate" | null>(null);
  const fingerprint = JSON.stringify(draft);
  const dirty = fingerprint !== JSON.stringify(state.config);
  const validation = submitted ? validateDraft(draft) : null;
  function report(text: string) {
    setNotice(text);
    toastManager.add({ type: "info", title: text });
    queueMicrotask(() => noticeRef.current?.focus());
  }
  async function perform(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      report(error instanceof Error ? error.message : "操作失败，请重试");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function parsedDraft() {
    setSubmitted(true);
    const result = validateDraft(draft);
    if (!result.success) {
      report(
        result.error.issues.some((i) => i.path[0] === "quotas")
          ? "请检查类型配额：频道、机器人与群组占比之和必须为 100%。"
          : "请检查展示参数的范围、必填项及整数要求。",
      );
      return null;
    }
    return result.data;
  }
  async function refresh() {
    await client.invalidateQueries({ queryKey: keys });
  }
  const cards = preview?.value.results[locale].cards ?? state.confirmed?.locales[locale] ?? [];
  const selection = preview?.value.results[locale];
  const sources = selection?.sources ?? state.confirmedSources[locale];
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <Badge variant="outline">配置版本 {state.revision}</Badge>
          <p className="min-w-0 text-sm text-muted-foreground">
            {statusNames[state.status] ?? state.status}
          </p>
        </div>
        <Button variant="outline" disabled={busy || dirty} onClick={() => perform(refresh)}>
          刷新状态
        </Button>
      </div>
      <p
        id="featured-notice"
        ref={noticeRef}
        tabIndex={-1}
        role="status"
        className="whitespace-pre-wrap text-sm"
      >
        {notice}
      </p>
      <Tabs defaultValue="settings">
        <TabsList aria-label="首页精选管理">
          <TabsTab value="settings">展示设置</TabsTab>
          <TabsTab value="rules">资源管理</TabsTab>
          <TabsTab value="preview">预览与发布</TabsTab>
        </TabsList>
        <TabsPanel value="settings">
          <Panel
            title="展示设置"
            description="保存仅更新配置。质量、语言及已发布详情页校验始终保留。"
          >
            <form
              aria-label="精选展示设置"
              action="/home-featured"
              method="post"
              onSubmit={(e) => {
                e.preventDefault();
                const config = parsedDraft();
                if (config)
                  void perform(async () => {
                    const result = await $featuredAdminChange({
                      data: { kind: "config", config, expectedRevision: state.revision },
                    });
                    if (result.status === "conflict") {
                      report("配置已被其他管理员修改，草稿已保留；请复制改动后重新加载页面。");
                      return;
                    }
                    report(result.status === "unchanged" ? "配置没有变化" : "配置已保存，尚未发布");
                    await refresh();
                  });
              }}
              className="flex flex-col gap-5"
            >
              <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
                <legend className="sr-only">展示参数</legend>
                <SwitchRow
                  label="启用首页精选"
                  hint="还需运行开关和有效详情页发布清单就绪。关闭后也需要发布关闭状态。"
                  checked={draft.enabled}
                  onChange={(enabled) => setDraft((d) => ({ ...d, enabled }))}
                />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {numberFields.map(([path, label, min, max]) => (
                    <Field
                      key={path}
                      data-invalid={
                        (validation &&
                          !validation.success &&
                          validation.error.issues.some(
                            (i) =>
                              path === i.path.join(".") || path.startsWith(`${i.path.join(".")}.`),
                          )) ||
                        undefined
                      }
                    >
                      <FieldLabel htmlFor={`featured-${path}`}>{label}</FieldLabel>
                      <Input
                        id={`featured-${path}`}
                        name={path}
                        type="number"
                        min={min}
                        max={max}
                        step={path.includes("Speed") ? "any" : 1}
                        required
                        aria-invalid={Boolean(
                          validation &&
                            !validation.success &&
                            validation.error.issues.some(
                              (i) =>
                                path === i.path.join(".") ||
                                path.startsWith(`${i.path.join(".")}.`),
                            ),
                        )}
                        aria-describedby={
                          validation && !validation.success ? "featured-notice" : undefined
                        }
                        value={
                          Number.isNaN(numberValue(draft, path)) ? "" : numberValue(draft, path)
                        }
                        onChange={(e) =>
                          setDraft((d) => editNumber(d, path, e.target.valueAsNumber))
                        }
                      />
                    </Field>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  频道、机器人与群组占比之和必须为
                  100%。人工推荐超出容量时按稳定排序截取，不能越过安全筛选。
                </p>
                <SwitchRow
                  label="排除推广资源"
                  checked={draft.excludePromoted}
                  onChange={(excludePromoted) => setDraft((d) => ({ ...d, excludePromoted }))}
                />
                <SwitchRow
                  label="中文版本允许合格的中文补位"
                  checked={draft.chineseFallback}
                  onChange={(chineseFallback) => setDraft((d) => ({ ...d, chineseFallback }))}
                />
                <SwitchRow
                  label="缺额时允许放宽类型配额"
                  checked={draft.quotaFallback}
                  onChange={(quotaFallback) => setDraft((d) => ({ ...d, quotaFallback }))}
                />
              </fieldset>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy}>
                  保存设置
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setDraft(structuredClone(defaultFeaturedConfig));
                    report("默认值已填入草稿，尚未保存或发布");
                  }}
                >
                  恢复默认配置
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy || !dirty}
                  onClick={() => {
                    setDraft(structuredClone(state.config));
                    setPreview(null);
                    setConfirmPublish(null);
                    report("未保存草稿已放弃");
                  }}
                >
                  放弃草稿
                </Button>
              </div>
            </form>
          </Panel>
        </TabsPanel>
        <TabsPanel value="rules">
          {dirty ? (
            <p role="note" className="mb-3 text-sm">
              有未保存的展示草稿，请先保存或放弃草稿，再修改规则。
            </p>
          ) : null}
          <Rules
            revision={state.revision}
            busy={busy || dirty}
            perform={perform}
            report={report}
            refresh={refresh}
          />
        </TabsPanel>
        <TabsPanel value="preview">
          <div className="flex flex-col gap-4">
            <Panel
              title="草稿预览"
              description="使用同一推荐策略和已确认详情清单。预览不保存、不轮换、不写 KV；正式轮换的成员可能不同。"
            >
              <div className="flex flex-wrap gap-3">
                <OptionSelect
                  label="预览语言"
                  className="w-40"
                  options={languages}
                  value={locale}
                  onChange={(v) => setLocale(v as Locale)}
                />
                <OptionSelect
                  label="预览设备"
                  className="w-40"
                  options={[
                    { value: "desktop", label: "桌面端" },
                    { value: "mobile", label: "移动端" },
                  ]}
                  value={device}
                  onChange={(v) => setDevice(v ?? "desktop")}
                />
                <OptionSelect
                  label="预览主题"
                  className="w-40"
                  options={[
                    { value: "light", label: "浅色" },
                    { value: "dark", label: "深色" },
                  ]}
                  value={theme}
                  onChange={(v) => setTheme(v ?? "light")}
                />
                <Button
                  disabled={busy}
                  onClick={() => {
                    const config = parsedDraft();
                    if (config)
                      void perform(async () => {
                        const value = await $featuredAdminPreview({
                          data: { config, expectedRevision: state.revision },
                        });
                        setPreview({ value, fingerprint });
                        report("预览已生成，线上数据未改变");
                      });
                  }}
                >
                  生成草稿预览
                </Button>
              </div>
              {preview && preview.fingerprint !== fingerprint ? (
                <p role="alert">设置已变化，请重新生成预览。</p>
              ) : null}
              <p className="text-sm text-muted-foreground">
                {selection
                  ? `合格候选 ${selection.candidateCount} · 合格人工 ${selection.manualEligible} · 人工超额 ${selection.manualOverflow} · ${selection.relaxed ? "已使用配额补位" : "标准配额"}`
                  : "尚未生成草稿预览，下方为 D1 最近确认的结果；有效性以上次刷新时为准。"}
              </p>
              <PreviewCards
                cards={cards}
                locale={locale}
                mobile={device === "mobile"}
                dark={theme === "dark"}
                siteUrl={state.siteUrl}
              />
              {cards.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>资源</TableHead>
                      <TableHead>类型 / 分类</TableHead>
                      <TableHead>推荐来源</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cards.map((c) => (
                      <TableRow key={c.username}>
                        <TableCell>{c.title}</TableCell>
                        <TableCell>
                          {c.kind} / {c.categoryName}
                        </TableCell>
                        <TableCell>
                          {sources[c.username] === "manual"
                            ? "人工推荐"
                            : sources[c.username] === "automatic"
                              ? "自动推荐"
                              : "历史来源未记录"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : null}
            </Panel>
            <Panel
              title="发布状态"
              description="时间为北京时间。写入确认不代表全球 KV 已同步；旧推荐按原有效期失效，最长撤销目标 15 分钟。"
            >
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">最近生成时间</dt>
                  <dd>{time(state.generatedAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">最近生成 / 最近确认写入版本</dt>
                  <dd>
                    {state.generation} / {state.publishedGeneration ?? "暂无"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">最近权威检查</dt>
                  <dd>{time(state.authorityCheckedAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">最近确认写入</dt>
                  <dd>{time(state.kvWrittenAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">下次轮换</dt>
                  <dd>{time(state.nextRotationAt)}</dd>
                </div>
              </dl>
              {!state.jobsEnabled ? (
                <p role="note">运行开关未开启，发布不可用。保存和预览仍可使用。</p>
              ) : null}
              {!state.deploymentId ? (
                <p role="note">暂无已确认的详情页部署清单，启用发布需等待清单就绪。</p>
              ) : null}
              {dirty ? <p role="note">有未保存草稿，请先保存再发布。</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={
                    busy ||
                    dirty ||
                    !state.jobsEnabled ||
                    (state.config.enabled && !state.deploymentId)
                  }
                  onClick={() => setConfirmPublish("refresh")}
                >
                  重新计算并发布
                </Button>
                <Button
                  disabled={
                    busy ||
                    dirty ||
                    !state.jobsEnabled ||
                    (state.config.enabled && !state.deploymentId)
                  }
                  onClick={() => setConfirmPublish("rotate")}
                >
                  立即轮换并发布
                </Button>
              </div>
              {confirmPublish && !dirty ? (
                <fieldset className="flex flex-col gap-3">
                  <legend className="sr-only">确认发布</legend>
                  <p>
                    将发布已保存的配置版本 {state.revision}。
                    {confirmPublish === "rotate"
                      ? "本操作会开始新的轮换周期。"
                      : "本操作会复核当前周期的推荐。"}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      disabled={busy}
                      onClick={() =>
                        perform(async () => {
                          const result = await $featuredAdminPublish({
                            data: {
                              kind: confirmPublish,
                              expectedRevision: state.revision,
                              expectedGeneration: state.generation,
                            },
                          });
                          setConfirmPublish(null);
                          report(publishMessages[result.status]);
                          await refresh();
                        })
                      }
                    >
                      确认发布
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => setConfirmPublish(null)}
                    >
                      取消
                    </Button>
                  </div>
                </fieldset>
              ) : null}
            </Panel>
          </div>
        </TabsPanel>
      </Tabs>
    </div>
  );
}

function PreviewCards({
  cards,
  locale,
  mobile,
  dark,
  siteUrl,
}: {
  cards: FeaturedPayload["locales"]["zh"];
  locale: Locale;
  mobile: boolean;
  dark: boolean;
  siteUrl: string;
}) {
  const split = Math.ceil(cards.length / 2);
  return (
    <div className={dark ? "dark" : ""} data-featured-preview>
      <div
        className="max-w-full overflow-hidden rounded-xl border bg-background p-4 text-foreground"
        style={{ width: mobile ? 390 : "100%" }}
      >
        <h3 className="mb-3 font-semibold">
          {locale === "en" ? "Featured Resources" : locale === "zh-hant" ? "精選資源" : "精选资源"}
        </h3>
        {!cards.length ? (
          <Empty>没有可展示的安全合格资源</Empty>
        ) : (
          [cards.slice(0, split), cards.slice(split)].map((row, index) => (
            <ul
              key={index === 0 ? "first" : "second"}
              className="my-2 flex gap-3 overflow-x-auto py-1"
              aria-label={index === 0 ? "预览第一行" : "预览第二行"}
            >
              {row.map((card) => (
                <li key={card.username} className="shrink-0">
                  <a
                    href={`${siteUrl}${locale === "zh" ? "" : `/${locale}`}/detail/${card.username}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl border bg-card p-2 text-card-foreground"
                    style={{ width: mobile ? 190 : 244, height: mobile ? 56 : 64 }}
                  >
                    <Avatar className={mobile ? "size-9" : "size-10"}>
                      {card.avatar ? <AvatarImage src={card.avatar} alt="" /> : null}
                      <AvatarFallback>{Array.from(card.title)[0]}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {card.title}
                        {card.verified ? (
                          <BadgeCheckIcon className="inline size-4" aria-label="已认证" />
                        ) : null}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {kindNames[locale][card.kind]} · {card.categoryName}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ))
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          静态布局预览，可横向浏览；自动滚动以实际首页验收为准。
        </p>
      </div>
    </div>
  );
}

function Rules({
  revision,
  busy,
  perform,
  report,
  refresh,
}: {
  revision: number;
  busy: boolean;
  perform: (f: () => Promise<void>) => Promise<void>;
  report: (s: string) => void;
  refresh: () => Promise<void>;
}) {
  const [locale, setLocale] = useState<Locale>("zh");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [ruleOffset, setRuleOffset] = useState(0);
  const rules = useQuery({
    queryKey: [...keys, "rules", ruleOffset],
    queryFn: ({ signal }) =>
      $featuredAdminRead({ data: { kind: "rules", offset: ruleOffset }, signal }),
    refetchOnWindowFocus: false,
    retry: false,
  });
  const found = useQuery({
    queryKey: [...keys, "search", search, offset],
    queryFn: ({ signal }) =>
      $featuredAdminRead({ data: { kind: "search", query: search, offset }, signal }),
    enabled: search.length >= 2,
    refetchOnWindowFocus: false,
  });
  function save(raw: unknown) {
    const rule = FeaturedRuleInput.safeParse(raw);
    if (!rule.success) {
      report("资源身份不完整，请重新搜索后选择");
      return;
    }
    void perform(async () => {
      const result = await $featuredAdminChange({
        data: { kind: "rule", rule: rule.data, expectedRevision: revision },
      });
      report(
        result.status === "saved"
          ? "规则已保存，尚未发布"
          : "规则未应用，请刷新后检查版本或资源身份",
      );
      await refresh();
    });
  }
  return (
    <Panel
      title="精选资源管理"
      description="规则按语言生效；人工不能绕过安全、语言或已发布详情页门槛。保存规则后需重新发布。"
    >
      <OptionSelect
        label="规则适用语言"
        className="w-48"
        options={languages}
        value={locale}
        onChange={(v) => setLocale(v as Locale)}
      />
      <search>
        <form
          action="/home-featured"
          method="get"
          aria-label="搜索站内资源"
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            setSearch(String(form.get("q") ?? "").trim());
            setOffset(0);
          }}
        >
          <Field>
            <FieldLabel htmlFor="featured-search">资源名称或用户名</FieldLabel>
            <Input
              id="featured-search"
              name="q"
              type="search"
              minLength={2}
              maxLength={80}
              required
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </Field>
          <Button type="submit">搜索</Button>
        </form>
      </search>
      {found.isError ? <p role="alert">搜索失败：{found.error.message}</p> : null}
      {found.isFetching ? <Skeleton className="h-24" /> : null}
      {found.data?.kind === "search" ? (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>资源</TableHead>
                <TableHead>类型 / 分类 / 语言</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {found.data.rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="block">{row.title}</span>
                    <span className="text-muted-foreground">@{row.username}</span>
                  </TableCell>
                  <TableCell>
                    {row.kind} / {row.category} / {row.lang ?? "未知"}
                  </TableCell>
                  <TableCell>
                    {row.status} / {row.liveness}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy || rules.isFetching || found.isFetching}
                        onClick={() =>
                          save({
                            entryId: row.id,
                            username: row.username,
                            kind: row.kind,
                            locale,
                            mode: "manual",
                          })
                        }
                      >
                        人工推荐
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy || rules.isFetching || found.isFetching}
                        onClick={() =>
                          save({
                            entryId: row.id,
                            username: row.username,
                            kind: row.kind,
                            locale,
                            mode: "excluded",
                          })
                        }
                      >
                        禁止推荐
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!found.data.rows.length ? <Empty>未找到资源</Empty> : null}
          <Pager
            offset={offset}
            hasMore={found.data.hasMore}
            change={setOffset}
            disabled={busy || rules.isFetching || found.isFetching}
          />
        </>
      ) : null}
      <h3 className="font-semibold">已保存规则</h3>
      {rules.isError ? <p role="alert">规则加载失败：{rules.error.message}</p> : null}
      {rules.data?.kind === "rules" ? (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>资源</TableHead>
                <TableHead>语言</TableHead>
                <TableHead>规则</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.data.rows.map((row) => (
                <TableRow key={`${row.entryId}:${row.locale}`}>
                  <TableCell>@{row.username}</TableCell>
                  <TableCell>{row.locale}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {row.mode === "manual" ? "人工推荐" : "禁止推荐"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || rules.isFetching || found.isFetching}
                      onClick={() => save({ ...row, mode: null })}
                    >
                      {row.mode === "manual" ? "移除人工推荐" : "恢复自动推荐资格"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!rules.data.rows.length ? <Empty>暂无人工或禁止规则</Empty> : null}
          <Pager
            offset={ruleOffset}
            hasMore={rules.data.hasMore}
            change={setRuleOffset}
            disabled={busy || rules.isFetching || found.isFetching}
          />
        </>
      ) : null}
    </Panel>
  );
}
function Pager({
  offset,
  hasMore,
  change,
  disabled,
}: {
  offset: number;
  hasMore: boolean;
  change: (v: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <Button
        size="sm"
        variant="outline"
        disabled={disabled || offset === 0}
        onClick={() => change(Math.max(0, offset - 50))}
      >
        上一页
      </Button>
      <span className="text-sm">第 {offset / 50 + 1} 页</span>
      <Button
        size="sm"
        variant="outline"
        disabled={disabled || !hasMore || offset >= 60000}
        onClick={() => change(offset + 50)}
      >
        下一页
      </Button>
    </div>
  );
}
