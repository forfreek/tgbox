import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/page-header.tsx";
import { ReportPage } from "@/features/entry-reports/report-page.tsx";
export const Route = createFileRoute("/entry-reports")({
  component: () => (
    <>
      <PageHeader title="失效反馈" description="按条目复核报告、查看处理记录和管理防滥用设置" />
      <ReportPage />
    </>
  ),
});
