import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  HeartPulse,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto max-w-7xl">
        <section className="relative overflow-hidden rounded-[32px] border border-border/70 bg-gradient-to-br from-cyan-500/15 via-white/80 to-teal-500/15 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur dark:from-cyan-400/10 dark:via-slate-900/70 dark:to-teal-400/10 md:p-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <p className="mb-4 inline-flex rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">
                Healthcare SaaS Platform
              </p>
              <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
                CareAxis Hospital Management System
              </h1>
              <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
                Premium-grade digital operations for hospitals: patient flow, clinical records,
                billing, emergencies, and team collaboration in one secure dashboard.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/login">
                    Launch Dashboard
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/login">View Modules</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  icon: HeartPulse,
                  title: "Clinical Workflows",
                  text: "Real-time doctor and nurse coordination",
                },
                {
                  icon: CalendarCheck2,
                  title: "Appointment Engine",
                  text: "Smart scheduling and queue visibility",
                },
                {
                  icon: Activity,
                  title: "Live Analytics",
                  text: "Hospital KPIs and occupancy trends",
                },
                {
                  icon: ShieldCheck,
                  title: "Secure Admin",
                  text: "Role-based controls and operations",
                },
              ].map((feature) => (
                <Card key={feature.title} className="bg-card/75 backdrop-blur">
                  <feature.icon className="size-6 text-cyan-600 dark:text-cyan-300" />
                  <h3 className="mt-3 font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{feature.text}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { label: "Active Patients", value: "1,284", icon: Users },
            { label: "Daily Appointments", value: "326", icon: CalendarCheck2 },
            { label: "Critical Alerts", value: "07", icon: Activity },
          ].map((item) => (
            <Card key={item.label} className="bg-card/75">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <item.icon className="size-4 text-primary" />
              </div>
              <p className="mt-2 text-3xl font-semibold">{item.value}</p>
            </Card>
          ))}
        </section>
      </div>
    </main>
  );
}
