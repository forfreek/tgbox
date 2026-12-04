import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BannerTranslations } from "@tgbox/shared";
import { useState } from "react";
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
import { $updateBannerTranslations, type PromotionRow } from "@/functions/promotions.ts";
import { invalidate } from "@/lib/query-keys.ts";
import { BannerTranslationsFields } from "./banner-translations.tsx";

export function BannerTranslationDialog({
  promotion,
  onClose,
}: {
  promotion: PromotionRow | null;
  onClose: () => void;
}) {
  const [translations, setTranslations] = useState(promotion?.banner?.translations ?? {});
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: () => {
      if (!promotion) throw new Error("请选择横幅");
      return $updateBannerTranslations({ data: { promotionId: promotion.id, translations } });
    },
    onSuccess: async (ok) => {
      if (!ok) {
        toastManager.add({ type: "error", title: "广告已结束或不存在" });
        return;
      }
      await invalidate(client, "promotions", "audit", "dashboardActivity");
      toastManager.add({
        type: "success",
        title: "三语文案已保存",
        description: "已标记网站待构建",
      });
      onClose();
    },
    onError: (error) =>
      toastManager.add({ type: "error", title: "保存失败", description: error.message }),
  });
  return (
    <Dialog open={promotion !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>首页横幅三语文案</DialogTitle>
          <DialogDescription>
            简体原文：{promotion?.banner?.title} · {promotion?.banner?.subtitle}
          </DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <form
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (BannerTranslations.safeParse(translations).success) save.mutate();
            }}
          >
            <BannerTranslationsFields
              value={translations}
              onChange={(value) => setTranslations(value ?? {})}
            />
            <Button
              type="submit"
              disabled={!BannerTranslations.safeParse(translations).success || save.isPending}
            >
              保存三语文案
            </Button>
          </form>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}
