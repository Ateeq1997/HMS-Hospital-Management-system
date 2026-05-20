"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@careaxis.local");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        toast.error("Login failed. Check your credentials.");
        return;
      }
      toast.success("Logged in successfully.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Unable to login right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-4 py-10 md:px-8">
      <div className="mx-auto max-w-md">
        <Card className="border-border/70 bg-card/85 backdrop-blur">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            <CardTitle>CareAxis Secure Login</CardTitle>
          </div>
          <CardDescription>
            Local backend authentication. No external services required.
          </CardDescription>

          <form className="mt-5 space-y-3" onSubmit={onSubmit}>
            <Input
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="mt-4 rounded-xl border border-border/60 bg-secondary/30 p-3 text-xs text-muted-foreground">
            Demo users: admin@careaxis.local / admin123, doctor@careaxis.local / doctor123,
            nurse@careaxis.local / nurse123, reception@careaxis.local / reception123
          </div>
        </Card>
      </div>
    </main>
  );
}
