import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/page-header.tsx";
import { HomeFeaturedPage } from "@/features/home-featured/page.tsx";
export const Route = createFileRoute("/home-featured")({ component: Page });
function Page() {
  return (
    <>
      <PageHeader
        title="首页精选"
        description="管理三语精选资源、展示设置与发布状态。预览和保存不会自动发布。"
      />
      <HomeFeaturedPage />
    </>
  );
}
