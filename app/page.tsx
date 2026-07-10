import { redirect } from "next/navigation";
import { isSiteUnlocked } from "@/lib/auth";
import { SiteGate } from "@/components/AuthForms";

export default function HomePage() {
  if (isSiteUnlocked()) redirect("/login");
  return <SiteGate />;
}
