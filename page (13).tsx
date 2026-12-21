import { AuthScreen } from "@/components/auth-screen";
import { authIntent, type AuthParams } from "@/lib/auth-intent";
export default async function Login({ searchParams }: { searchParams: Promise<AuthParams> }) {
  return <AuthScreen mode="login" intent={authIntent(await searchParams)} />;
}
