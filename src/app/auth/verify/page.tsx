"use client";

import { useState } from "react";
import { verify } from "@/lib/api/auth";
import { AuthCard } from "@/components/layout/AuthCard";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function VerifyPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  return (
    <AuthCard title="Verify email">
      <div className="space-y-4">
        {msg ? <Alert kind={msg.kind} message={msg.text} /> : null}
        <Field label="Email">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Verification token">
          <Input value={token} onChange={(e) => setToken(e.target.value)} placeholder="token..." />
        </Field>
        <Button
          disabled={busy || !email || !token}
          onClick={async () => {
            setBusy(true);
            setMsg(null);
            try {
              await verify({ email, verification_token: token });
              setMsg({ kind: "success", text: "Verified. You can now login." });
            } catch (e) {
              setMsg({ kind: "error", text: e instanceof Error ? e.message : "Verification failed" });
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Verifying..." : "Verify"}
        </Button>
        <div className="text-sm text-zinc-600">
          <a className="font-medium text-zinc-900 hover:underline" href="/auth/login">
            Go to login
          </a>
        </div>
      </div>
    </AuthCard>
  );
}
