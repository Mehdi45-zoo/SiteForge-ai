import { requireUser } from "@/lib/require-user";
import { Builder } from "@/components/builder";
import { getTemplateId, createTemplateSite } from "@/lib/templates";
export default async function NewBuilder({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const template = getTemplateId((await searchParams).template);
  const { user } = await requireUser(template);
  return <Builder key={template || "new"} userEmail={user.email ?? ""} initialSite={template ? createTemplateSite(template) : undefined} />;
}
