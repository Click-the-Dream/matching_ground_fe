import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { createMatchRequest } from "@/lib/api/matches";
import type { AgentCandidate } from "@/lib/api/agent";

export function CandidateCard({ candidate }: { candidate: AgentCandidate }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-zinc-900">
            {candidate.full_name ? candidate.full_name : candidate.user_id}
          </div>
          {candidate.full_name ? (
            <div className="mt-0.5 text-xs text-zinc-500 break-all">{candidate.user_id}</div>
          ) : null}
          <div className="mt-2 text-xs text-zinc-600">
            {typeof candidate.score === "number" ? `score: ${candidate.score}` : null}
            {typeof candidate.distance_km === "number" ? ` · distance_km: ${candidate.distance_km}` : null}
          </div>

          {candidate.shared_interests?.length ? (
            <div className="mt-3">
              <div className="text-xs font-medium text-zinc-700">Shared interests</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {candidate.shared_interests.slice(0, 10).map((i, idx) => (
                  <span
                    key={`${i}-${idx}`}
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-700"
                  >
                    {i}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {candidate.shared_traits?.length ? (
            <div className="mt-3">
              <div className="text-xs font-medium text-zinc-700">Shared traits</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {candidate.shared_traits.slice(0, 10).map((t, idx) => (
                  <span
                    key={`${t.key}-${idx}`}
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-700"
                  >
                    {t.key}
                    {typeof t.score === "number" ? ` (${t.score})` : ""}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {candidate.reasons?.length ? (
            <ul className="mt-3 list-disc pl-5 text-xs text-zinc-700">
              {candidate.reasons.slice(0, 6).map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="w-full sm:w-72">
          {msg ? <Alert kind={msg.kind} message={msg.text} /> : null}
          <div className="mt-3">
            <Field label="Optional note">
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hey! Want to connect?" />
            </Field>
          </div>
          <div className="mt-2">
            <Button
              className="w-full"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setMsg(null);
                try {
                  await createMatchRequest({ target_id: candidate.user_id, note: note || null });
                  setMsg({ kind: "success", text: "Match request sent." });
                } catch (e) {
                  setMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to send match request" });
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Sending..." : "Send match request"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

