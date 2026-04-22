"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { login } from "@/lib/api/auth";
import { setTokens } from "@/lib/auth/tokens";
import { putMyGeolocation } from "@/lib/api/users";
import { AuthCard } from "@/components/layout/AuthCard";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  return (
    <AuthCard title="Login">
      <div className="space-y-4">
        {msg ? <Alert kind={msg.kind} message={msg.text} /> : null}
        <Field label="Email">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password">
          <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
        </Field>
        <Button
          disabled={busy || !email || !password}
          onClick={async () => {
            setBusy(true);
            setMsg(null);
            try {
              const tokens = await login({ email, password });
              setTokens(tokens);
              
              // Request geolocation
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  async (position) => {
                    try {
                      await putMyGeolocation({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude,
                      });
                    } catch (geolocationError) {
                      console.error("Failed to send geolocation:", geolocationError);
                    }
                    router.push("/");
                  },
                  (error) => {
                    console.error("Geolocation error:", error);
                    // Redirect to home even if geolocation fails
                    router.push("/");
                  }
                );
              } else {
                router.push("/");
              }
            } catch (e) {
              setMsg({ kind: "error", text: e instanceof Error ? e.message : "Login failed" });
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Logging in..." : "Login"}
        </Button>
        <div className="text-sm text-zinc-600">
          <a className="font-medium text-zinc-900 hover:underline" href="/auth/signup">
            Sign up
          </a>
          {" · "}
          <a className="font-medium text-zinc-900 hover:underline" href="/auth/verify">
            Verify
          </a>
        </div>
      </div>
    </AuthCard>
  );
}
