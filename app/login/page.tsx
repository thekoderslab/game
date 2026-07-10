import { redirect } from "next/navigation";
import { isSiteUnlocked, getCurrentProfile } from "@/lib/auth";
import { LoginPanel } from "@/components/AuthForms";

export default async function LoginPage() {
  if (!isSiteUnlocked()) redirect("/");
  const profile = await getCurrentProfile();
  if (profile) redirect("/board");
  return <LoginPanel />;
}
