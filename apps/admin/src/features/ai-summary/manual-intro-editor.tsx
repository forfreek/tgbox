import { MANUAL_INTRO_MAX_LENGTH } from "@tgbox/shared";
import { useState } from "react";
import { Button } from "@/components/coss/ui/button.tsx";
import { Card } from "@/components/coss/ui/card.tsx";
import { Textarea } from "@/components/coss/ui/textarea.tsx";
import type { SummaryAction, SummaryDetail } from "@/functions/ai-summary.ts";

export function ManualIntroEditor({
  detail,
  busy,
  act,
}: {
  detail: SummaryDetail;
  busy: boolean;
  act: (data: SummaryAction) => void;
}) {
  const saved = detail.manualDraft ?? (detail.review?.revision_id === null ? detail.review : null);
  const [text, setText] = useState({
    zh: saved?.zh ?? "",
    hant: saved?.hant ?? "",
    en: saved?.en ?? "",
  });
  const [restoreVersion, setRestoreVersion] = useState("");
  const expectedDraftVersion = detail.manualDraft?.version ?? 0;
  const draftBase = { entryId: detail.entry?.id ?? 0, expectedDraftVersion };
  const changed =
    text.zh !== (saved?.zh ?? "") ||
    text.hant !== (saved?.hant ?? "") ||
    text.en !== (saved?.en ?? "");
  return (
    <Card className="flex flex-col gap-4 p-4">
      <form
        aria-labelledby="manual-intro-title"
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const submitter = (event.nativeEvent as SubmitEvent)
            .submitter as HTMLButtonElement | null;
          if (submitter?.value === "publish") {
            act({
              action: "publish_manual",
              ...draftBase,
              ...text,
              expectedVersion: detail.source?.editVersion ?? 0,
              observationToken: detail.source?.observationToken ?? null,
              sourceGuard: detail.entry?.source_guard ?? "",
            });
          } else act({ action: "save_manual_draft", ...draftBase, ...text });
        }}
      >
        <h3 id="manual-intro-title" className="font-semibold">
          人工三语正文
        </h3>
        <p id="manual-intro-help" className="text-muted-foreground text-sm">
          粘贴在外部完成的正文及翻译，保留分段。保存草稿不会影响当前发布或自动生成；发布后锁定自动改写，下一次网站构建后生效。每种语言最多{" "}
          {MANUAL_INTRO_MAX_LENGTH.toLocaleString("zh-CN")} 个字符。
        </p>
        {(
          [
            ["zh", "简体中文", "zh-Hans"],
            ["hant", "繁体中文", "zh-Hant"],
            ["en", "English", "en"],
          ] as const
        ).map(([name, label, lang]) => (
          <div key={name} className="flex flex-col gap-1">
            <label htmlFor={`manual-intro-${name}`}>{label}</label>
            <Textarea
              className="[&_textarea]:max-h-80 [&_textarea]:overflow-y-auto"
              id={`manual-intro-${name}`}
              name={name}
              lang={lang}
              rows={8}
              aria-describedby="manual-intro-help"
              maxLength={MANUAL_INTRO_MAX_LENGTH}
              value={text[name]}
              disabled={busy}
              onChange={(event) =>
                setText((current) => ({ ...current, [name]: event.target.value }))
              }
            />
          </div>
        ))}
        <p className="text-muted-foreground text-sm">
          草稿可暂缺译文；发布须填写完整三语。
          {changed ? "有未保存的修改。" : `当前保存版本：${expectedDraftVersion || "尚无"}。`}
        </p>
        <details>
          <summary className="cursor-pointer py-2">预览三语正文</summary>
          {(
            [
              ["zh", "简体中文", "zh-Hans"],
              ["hant", "繁体中文", "zh-Hant"],
              ["en", "English", "en"],
            ] as const
          ).map(([name, label, lang]) => (
            <section key={name} className="mt-3">
              <h4 className="font-medium">{label}</h4>
              <p lang={lang} dir="auto" className="whitespace-pre-wrap break-words">
                {text[name] || "尚未填写"}
              </p>
            </section>
          ))}
        </details>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" name="intent" value="draft" variant="outline" disabled={busy}>
            保存草稿
          </Button>
          <Button type="submit" name="intent" value="publish" disabled={busy}>
            保存并发布三语正文
          </Button>
          {detail.source && detail.publicContract !== null ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() =>
                act({
                  action: "withdraw",
                  entryId: draftBase.entryId,
                  expectedVersion: detail.source?.editVersion ?? 0,
                  observationToken: detail.source?.observationToken ?? "",
                })
              }
            >
              撤回当前发布
            </Button>
          ) : null}
        </div>
      </form>
      {expectedDraftVersion > 0 ? (
        <form
          aria-labelledby="manual-history-title"
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            act({
              action: "restore_manual_draft",
              ...draftBase,
              restoreVersion: Number(restoreVersion),
            });
          }}
        >
          <h4 id="manual-history-title" className="font-medium">
            历史版本
          </h4>
          <ul className="text-muted-foreground text-sm">
            {detail.manualVersions.map((version) => (
              <li key={version.version}>
                版本 {version.version} ·{" "}
                {version.kind === "published"
                  ? "发布时保存"
                  : version.kind === "restored"
                    ? "恢复为草稿"
                    : "草稿"}{" "}
                · {new Date(version.created_at).toLocaleString("zh-CN")}
              </li>
            ))}
          </ul>
          <label htmlFor="manual-restore-version">要恢复的版本号（1–{expectedDraftVersion}）</label>
          <input
            id="manual-restore-version"
            name="version"
            type="number"
            min={1}
            max={expectedDraftVersion}
            step={1}
            required
            className="min-h-10 rounded-md border border-input bg-background px-3 text-base"
            value={restoreVersion}
            onChange={(event) => setRestoreVersion(event.target.value)}
            aria-describedby="manual-restore-help"
          />
          <p id="manual-restore-help" className="text-muted-foreground text-sm">
            列出最近20版，更早版本可输入版本号恢复。先保存未保存的修改；恢复会另存草稿并回填编辑器，需再次发布才替换线上内容。
          </p>
          <Button type="submit" variant="outline" disabled={busy || changed}>
            恢复为新草稿
          </Button>
        </form>
      ) : null}
    </Card>
  );
}
