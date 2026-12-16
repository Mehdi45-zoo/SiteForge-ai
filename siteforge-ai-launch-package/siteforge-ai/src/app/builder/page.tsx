import { requireUser } from "@/lib/require-user";
import { Builder } from "@/components/builder";
export default async function NewBuilder(){const {user}=await requireUser();return <Builder userEmail={user.email??""}/>;}
