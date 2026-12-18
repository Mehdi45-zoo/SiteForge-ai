import { AuthScreen } from "@/components/auth-screen";
import { getTemplateId } from "@/lib/templates";
export default async function Login({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  return <AuthScreen mode="login" templateId={getTemplateId((await searchParams).template)} />;
}
