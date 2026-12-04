import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "@/components/coss/ui/button.tsx";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/components/coss/ui/dialog.tsx";
import { toastManager } from "@/components/coss/ui/toast.tsx";
import { $updateBannerImage } from "@/functions/promotion-image.ts";
import type { PromotionRow } from "@/functions/promotions.ts";
import { invalidate } from "@/lib/query-keys.ts";

/** Resize before upload; the server independently validates size and file signature. */
async function prepareImage(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024 ||
    !file.size
  )
    throw new Error("请选择 5 MB 以内的 JPEG、PNG 或 WebP 图片");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.width * image.height > 40000000) throw new Error("图片像素过大，请先缩小");
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("浏览器无法处理图片");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85),
    );
    if (!blob) throw new Error("图片处理失败");
    return new File([blob], "banner.webp", { type: blob.type });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function BannerImageDialog({
  promotion,
  onClose,
}: {
  promotion: PromotionRow;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(promotion.banner?.imageUrl ?? null);
  const [changed, setChanged] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const client = useQueryClient();
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const save = useMutation({
    mutationFn: () => {
      const form = new FormData();
      form.set("promotionId", String(promotion.id));
      if (file) form.set("image", file);
      else form.set("remove", "true");
      return $updateBannerImage({ data: form });
    },
    onSuccess: async (ok) => {
      if (!ok) {
        setError("广告已结束或不存在");
        return;
      }
      await invalidate(client, "promotions", "audit", "dashboardActivity");
      toastManager.add({
        type: "success",
        title: "广告图片已保存",
        description: "已标记网站待构建，构建发布后生效",
      });
      onClose();
    },
    onError: (e) => setError(e.message),
  });
  const busy = processing || save.isPending;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>广告图片（可选）</DialogTitle>
          <DialogDescription>
            三种语言共用一张图片。主体请放在中间，边缘可能裁切；保留网页标题与链接。
          </DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <div className="flex min-w-0 flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm">
              上传或替换图片（JPEG、PNG、WebP，最大 5 MB）
              <input
                type="file"
                className="min-w-0 w-full max-w-full"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={async (e) => {
                  const selected = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (!selected) return;
                  setProcessing(true);
                  setError("");
                  try {
                    setFile(await prepareImage(selected));
                    setChanged(true);
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "图片处理失败");
                  } finally {
                    setProcessing(false);
                  }
                }}
              />
            </label>
            {[
              ["桌面卡片", "aspect-[16/10] w-full max-w-72"],
              ["手机紧凑卡片", "h-20 w-full max-w-44"],
            ].map(([label, size]) => (
              <div key={label}>
                <p className="mb-1 text-xs">{label}</p>
                <div
                  className={`relative isolate flex flex-col justify-end overflow-hidden rounded-xl bg-gradient-to-br from-slate-600 to-slate-900 p-3 text-white ${size}`}
                >
                  {preview && (
                    <img
                      src={preview}
                      alt=""
                      className="absolute inset-0 -z-20 size-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 to-black/10" />
                  <span className="absolute left-2 top-2 rounded bg-black/40 px-1 text-xs">
                    广告
                  </span>
                  <strong className="line-clamp-2 text-sm">{promotion.banner?.title}</strong>
                  <span className="truncate text-xs">{promotion.banner?.subtitle}</span>
                </div>
              </div>
            ))}
            {error && (
              <p role="alert" className="text-sm text-destructive-foreground">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={busy || !preview}
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setChanged(true);
                }}
              >
                移除图片
              </Button>
              <Button disabled={busy || !changed} onClick={() => save.mutate()}>
                {busy ? "处理中…" : "保存图片"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              移除后恢复原渐变背景。未上传的广告及空置招租位保持原样。
            </p>
          </div>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}
