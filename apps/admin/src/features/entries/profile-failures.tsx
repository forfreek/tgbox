import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/coss/ui/button.tsx";
import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/components/coss/ui/sheet.tsx";
import { $listProfileFailures } from "@/functions/health.ts";

function FailureList() {
  const list = useQuery({
    queryKey: ["profile-failures"],
    queryFn: ({ signal }) => $listProfileFailures({ signal }),
    gcTime: 0,
    staleTime: 0,
  });
  if (list.isPending) return <p>正在读取诊断记录…</p>;
  if (list.isError) return <p role="alert">读取失败，请稍后重新打开。</p>;
  if (!list.data.length) return <p>最近 7 天没有主页解析失败记录。</p>;
  return list.data.map((row) => (
    <details key={row.checkId} className="border-b py-3 text-sm">
      <summary className="cursor-pointer break-words">
        <strong>@{row.target}</strong> · {row.trigger} ·{" "}
        {new Date(row.observedAt).toLocaleString("zh-CN", {
          timeZone: "Asia/Shanghai",
          hour12: false,
        })}
        <span className="mt-1 block text-muted-foreground text-xs">
          {row.decision === "healthy"
            ? "对照频道正常，仅本次提交解析失败"
            : row.decision === "backoff"
              ? "对照请求也失败，已请求来源退避"
              : row.decision === "inconclusive"
                ? "对照结果无法确认，来源状态保持不变"
                : "未发起对照请求"}
        </span>
      </summary>
      <pre className="mt-3 whitespace-pre-wrap break-all rounded-md bg-muted p-3 text-xs">
        {row.detail}
      </pre>
    </details>
  ));
}

export function ProfileFailures() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        来源诊断
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetPopup side="right" className="md:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Telegram 主页解析失败</SheetTitle>
            <SheetDescription>
              最近 7 天，最多 64
              条，时间为北京时间。展开查看脱敏页面片段和对照请求结果。解析失败不代表条目失效。
            </SheetDescription>
          </SheetHeader>
          <SheetPanel>{open && <FailureList />}</SheetPanel>
        </SheetPopup>
      </Sheet>
    </>
  );
}
