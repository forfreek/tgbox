import { featuredSelectionInputs, featuredSources, selectFeaturedResources } from "@tgbox/core";
import { type Db, readFeaturedAuthority } from "@tgbox/db";
import { FeaturedConfig, FeaturedPayload, parseFeaturedPayload } from "@tgbox/shared";
import { z } from "zod";
import { type FeaturedAdminRuntime, refreshAdminFeatured } from "./home-featured-publication.ts";

const version = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const FeaturedPreviewInput = z.strictObject({
  config: FeaturedConfig,
  expectedRevision: version,
});
export const FeaturedPublishInput = z.strictObject({
  kind: z.enum(["refresh", "rotate"]),
  expectedRevision: version,
  expectedGeneration: version,
});

/** Read-only: never acquires a lease, mutates the cycle, saves a draft, or touches KV. */
export async function previewAdminFeatured(
  db: Db,
  raw: unknown,
  mediaOrigin: string,
  now = Date.now(),
) {
  const input = FeaturedPreviewInput.parse(raw);
  const snapshot = await readFeaturedAuthority(db, now);
  if (snapshot.control.revision !== input.expectedRevision)
    throw new Error("配置已变化，请刷新后预览");
  const { candidates, selectionRules } = featuredSelectionInputs(snapshot);
  let previous: FeaturedPayload | null = null;
  try {
    previous = FeaturedPayload.parse(JSON.parse(snapshot.control.selection_json ?? "null"));
  } catch {
    /* No previous cycle. */
  }
  const result = Object.fromEntries(
    (["zh", "zh-hant", "en"] as const).map((locale) => {
      const selected = selectFeaturedResources({
        config: input.config,
        locale,
        seed: `preview:${snapshot.control.revision}:${snapshot.control.generation}`,
        now,
        cycleStartedAt: now,
        candidates: [...candidates.values()],
        rules: selectionRules,
        previousCycle: previous?.locales[locale].map((c) => c.username) ?? [],
      });
      const valid = parseFeaturedPayload(
        JSON.stringify({
          schemaVersion: 1,
          configVersion: 1,
          configRevision: input.expectedRevision,
          // A validation envelope only; no generation is acquired or persisted by preview.
          generation: snapshot.control.generation + 1,
          enabled: true,
          deploymentId: snapshot.control.active_deployment,
          authorityCheckedAt: now,
          generatedAt: now,
          validUntil: now + 900_000,
          nextRotationAt: now + input.config.rotationHours * 3_600_000,
          display: input.config.display,
          locales: { zh: selected.cards, "zh-hant": selected.cards, en: selected.cards },
        }),
        now,
        mediaOrigin,
        snapshot.control.active_deployment ?? "",
      );
      if (selected.cards.length && !valid) throw new Error("预览资源数据不符合发布安全规则");
      return [
        locale,
        {
          ...selected,
          sources: featuredSources(candidates.values(), selectionRules, locale, selected.cards),
        },
      ];
    }),
  );
  return {
    revision: snapshot.control.revision,
    deploymentId: snapshot.control.active_deployment,
    results: result as Record<
      "zh" | "zh-hant" | "en",
      ReturnType<typeof selectFeaturedResources> & { sources: Record<string, string> }
    >,
  };
}

export async function publishAdminFeatured(env: FeaturedAdminRuntime, raw: unknown, actor: string) {
  const input = FeaturedPublishInput.parse(raw);
  return refreshAdminFeatured(env, input.kind, {
    revision: input.expectedRevision,
    generation: input.expectedGeneration,
    actor,
  });
}
