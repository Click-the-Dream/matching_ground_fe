"use client";

import { useState } from "react";
import { signup } from "@/lib/api/auth";
import { AuthCard } from "@/components/layout/AuthCard";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  return (
    <AuthCard title="Sign up">
      <div className="space-y-4">
        {msg ? <Alert kind={msg.kind} message={msg.text} /> : null}
        <Field label="Email">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password" hint="Backend rules apply.">
          <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
        </Field>
        <Button
          disabled={busy || !email || !password}
          onClick={async () => {
            setBusy(true);
            setMsg(null);
            try {
              await signup({ email, password });
              setMsg({ kind: "success", text: "Signup started. Verify your email token next." });
            } catch (e) {
              setMsg({ kind: "error", text: e instanceof Error ? e.message : "Signup failed" });
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Signing up..." : "Sign up"}
        </Button>
        <div className="text-sm text-zinc-600">
          <a className="font-medium text-zinc-900 hover:underline" href="/auth/login">
            Login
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
