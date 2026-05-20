import { HMSDashboard } from "@/components/dashboard/hms-dashboard";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    redirect("/login");
  }

  return <HMSDashboard initialRole={session.role} userName={session.name} />;
}

