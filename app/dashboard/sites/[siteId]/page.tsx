import SiteEditor from "@/app/components/customer/SiteEditor";
import { SiteIdProvider } from "@/app/components/customer/SiteIdContext";

export default async function SiteEditorPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;

  return (
    <SiteIdProvider siteId={siteId}>
      <SiteEditor siteId={siteId} />
    </SiteIdProvider>
  );
}
