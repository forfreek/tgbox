import type { BannerContent } from "@tgbox/shared";
import { Input } from "@/components/coss/ui/input.tsx";
import { Field } from "@/features/settings/fields.tsx";
import { BannerPreview } from "./content.tsx";

export function BannerTranslationsFields({
  value,
  onChange,
}: {
  value: BannerContent["translations"];
  onChange: (value: BannerContent["translations"]) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted-foreground text-xs">
        上方为简体原文。翻译整组留空时显示原文；填写时请补齐标题和副标题。
      </p>
      {(["zh-hant", "en"] as const).map((locale) => (
        <fieldset key={locale} className="grid min-w-0 gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">
            {locale === "en" ? "English" : "繁體中文"}
          </legend>
          {(["title", "subtitle"] as const).map((field) => (
            <Field
              key={field}
              label={field === "title" ? "标题" : "副标题"}
              htmlFor={`banner-${locale}-${field}`}
            >
              <Input
                id={`banner-${locale}-${field}`}
                lang={locale === "en" ? "en" : "zh-Hant"}
                maxLength={
                  locale === "en" ? (field === "title" ? 60 : 120) : field === "title" ? 20 : 40
                }
                value={value?.[locale]?.[field] ?? ""}
                onChange={(event) => {
                  const copy = {
                    title: "",
                    subtitle: "",
                    ...value?.[locale],
                    [field]: event.target.value,
                  };
                  onChange({
                    ...value,
                    [locale]: copy.title.trim() || copy.subtitle.trim() ? copy : undefined,
                  });
                }}
              />
            </Field>
          ))}
          {value?.[locale] && (
            <div className="sm:col-span-2">
              <BannerPreview banner={value[locale]} />
            </div>
          )}
        </fieldset>
      ))}
    </div>
  );
}
