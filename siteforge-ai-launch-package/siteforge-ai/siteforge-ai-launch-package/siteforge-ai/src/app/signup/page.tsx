import { AuthScreen } from "@/components/auth-screen";
import { getTemplateId } from "@/lib/templates";
export default async function Signup({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  return <AuthScreen mode="signup" templateId={getTemplateId((await searchParams).template)} />;
}
