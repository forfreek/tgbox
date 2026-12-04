import type { SearchSettings } from "@tgbox/search-analytics/config";
import { parseTelegramRef } from "@tgbox/shared";
import { Button } from "@/components/coss/ui/button.tsx";
import { Input } from "@/components/coss/ui/input.tsx";
export function EmptyBotsForm({
  settings,
  busy,
  save,
}: {
  settings: { version: number; value: SearchSettings };
  busy: boolean;
  save: (raw: unknown) => void;
}) {
  return (
    <form
      key={settings.version}
      className="grid gap-4 rounded-xl border p-5"
      aria-label="零结果推荐机器人"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const bots = Array.from({ length: 4 }, (_, i) => ({
          name: String(f.get(`name-${i}`) ?? "").trim(),
          username:
            parseTelegramRef(String(f.get(`username-${i}`) ?? "")) ??
            String(f.get(`username-${i}`) ?? "").trim(),
        })).filter((b) => b.name || b.username);
        save({
          version: 1,
          action: "settings",
          expectedVersion: settings.version,
          value: { ...settings.value, emptySearchBots: bots },
        });
      }}
    >
      <h2 className="font-semibold">零结果推荐机器人（最多4个）</h2>
      <p className="text-sm text-muted-foreground">
        网站搜索无结果时按以下顺序展示。填写名称与站内已公开收录的机器人用户名，支持 @用户名或
        Telegram 链接；整行留空可移除。沿用条目现有 start 参数及站内打开方式，配置最长约60秒生效。
      </p>
      <fieldset disabled={busy} className="grid gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-2">
            <label htmlFor={`empty-bot-name-${i}`} className="grid gap-1">
              机器人 {i + 1} 名称
              <Input
                id={`empty-bot-name-${i}`}
                name={`name-${i}`}
                maxLength={40}
                defaultValue={settings.value.emptySearchBots[i]?.name ?? ""}
              />
            </label>
            <label htmlFor={`empty-bot-username-${i}`} className="grid gap-1">
              机器人 {i + 1} 用户名
              <Input
                id={`empty-bot-username-${i}`}
                name={`username-${i}`}
                maxLength={256}
                placeholder="example_bot"
                defaultValue={settings.value.emptySearchBots[i]?.username ?? ""}
              />
            </label>
          </div>
        ))}
        <Button type="submit">保存零结果推荐</Button>
      </fieldset>
    </form>
  );
}
