"use client";

import { useEffect, useState } from "react";
import { listMatchRequests, respondToMatchRequest, type MatchRequest } from "@/lib/api/matches";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

export default function PeoplePage() {
  const [items, setItems] = useState<MatchRequest[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  async function refresh() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await listMatchRequests();
      setItems(res.items ?? []);
      if (!res.items?.length) setMsg({ kind: "info", text: "No match requests." });
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to load match requests" });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    refresh().catch(() => {});
  }, []);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">People</div>
          <div className="mt-1 text-sm text-zinc-600">Match requests you’ve received or sent.</div>
        </div>
        <Button variant="secondary" disabled={busy} onClick={() => refresh()}>
          {busy ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      {msg ? (
        <div className="mt-4">
          <Alert kind={msg.kind} message={msg.text} />
        </div>
      ) : null}

      <div className="mt-6 space-y-3">
        {items.map((r) => (
          <div key={r.request_id} className="rounded-xl border border-zinc-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Request {r.request_id}</div>
                <div className="mt-1 text-xs text-zinc-600">
                  status: {r.status} · from: {r.requester_id} · to: {r.target_user_id}
                </div>
                {r.note ? <div className="mt-2 text-sm text-zinc-800">Note: {r.note}</div> : null}
              </div>
              <div className="flex gap-2">
                <Button
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setMsg(null);
                    try {
                      await respondToMatchRequest(r.request_id, { action: "accept" });
                      setMsg({ kind: "success", text: "Accepted request." });
                      await refresh();
                    } catch (e) {
                      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to accept" });
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Accept
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setMsg(null);
                    try {
                      await respondToMatchRequest(r.request_id, { action: "reject" });
                      setMsg({ kind: "success", text: "Rejected request." });
                      await refresh();
                    } catch (e) {
                      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to reject" });
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Reject
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

