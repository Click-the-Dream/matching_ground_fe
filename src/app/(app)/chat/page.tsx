"use client";

import { useEffect, useState } from "react";
import { listMatches, type Match } from "@/lib/api/matches";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

export default function ChatListPage() {
  const [items, setItems] = useState<Match[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  async function refresh() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await listMatches();
      setItems(res.matches ?? []);
      if (!res.matches?.length) setMsg({ kind: "info", text: "No conversations yet. Accept a match request first." });
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to load conversations" });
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
          <div className="text-lg font-semibold">Chats</div>
          <div className="mt-1 text-sm text-zinc-600">Conversations are accepted matches.</div>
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

      <div className="mt-6 space-y-2">
        {items.map((m) => (
          <a
            key={m.id}
            href={`/chat/${m.id}`}
            className="block rounded-xl border border-zinc-200 p-4 hover:bg-zinc-50"
          >
            <div className="text-sm font-semibold">Match {m.id}</div>
            <div className="mt-1 text-xs text-zinc-600">
              {m.user_a_id} ↔ {m.user_b_id}
              {m.closed_at ? ` · closed: ${m.closed_reason ?? "yes"}` : ""}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

