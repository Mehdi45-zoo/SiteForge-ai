import { AuthScreen } from "@/components/auth-screen";
import { authIntent, type AuthParams } from "@/lib/auth-intent";
export default async function Signup({ searchParams }: { searchParams: Promise<AuthParams> }) {
  return <AuthScreen mode="signup" intent={authIntent(await searchParams)} />;
}
