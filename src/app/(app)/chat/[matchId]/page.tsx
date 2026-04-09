"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { listMatchMessages, sendMatchMessage, type MatchMessage } from "@/lib/api/matches";
import { getAccessToken } from "@/lib/auth/tokens";
import { wsBaseUrl } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

type WsEvent =
  | { type: "presence"; user_id: string; status: string }
  | { type: "typing"; user_id: string; is_typing: boolean }
  | { type: "message"; message: MatchMessage }
  | { type: string; [k: string]: unknown };

export default function ChatThreadPage() {
  const params = useParams<{ matchId: string }>();
  const matchId = params.matchId;

  const [messages, setMessages] = useState<MatchMessage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>("disconnected");
  const [otherTyping, setOtherTyping] = useState(false);
  const [info, setInfo] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const wsUrl = useMemo(() => {
    const token = getAccessToken();
    if (!token) return null;
    return `${wsBaseUrl()}/ws/matches/${encodeURIComponent(matchId)}?token=${encodeURIComponent(token)}`;
  }, [matchId]);

  async function loadInitial() {
    setBusy(true);
    setInfo(null);
    try {
      const res = await listMatchMessages(matchId, null);
      setMessages(res.messages ?? []);
      setNextCursor(res.next_cursor ?? null);
    } catch (e) {
      setInfo({ kind: "error", text: e instanceof Error ? e.message : "Failed to load messages" });
    } finally {
      setBusy(false);
    }
  }

  async function loadMore() {
    if (!nextCursor) return;
    setBusy(true);
    setInfo(null);
    try {
      const res = await listMatchMessages(matchId, nextCursor);
      setMessages((prev) => [...(res.messages ?? []), ...prev]);
      setNextCursor(res.next_cursor ?? null);
    } catch (e) {
      setInfo({ kind: "error", text: e instanceof Error ? e.message : "Failed to load more" });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    loadInitial().catch(() => {});
  }, [matchId]);

  useEffect(() => {
    if (!wsUrl) return;
    setStatus("connecting");
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("connected");
      try {
        ws.send(JSON.stringify({ type: "presence", status: "online" }));
      } catch {
        // ignore
      }
    };
    ws.onclose = () => setStatus("disconnected");
    ws.onerror = () => setStatus("error");
    ws.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.data)) as WsEvent;
        if (parsed.type === "message") {
          const m = (parsed as any).message as MatchMessage | undefined;
          if (m && typeof m.id === "string") setMessages((prev) => [...prev, m]);
        } else if (parsed.type === "typing") {
          setOtherTyping(Boolean(parsed.is_typing));
        }
      } catch {
        // ignore
      }
    };

    return () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    };
  }, [wsUrl]);

  function emitTyping(isTyping: boolean) {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "typing", is_typing: isTyping }));
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-lg font-semibold">Chat</div>
            <div className="mt-1 text-xs text-zinc-600">
              match_id: {matchId} · ws: {status}
              {otherTyping ? " · other user typing…" : ""}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={busy || !nextCursor} onClick={() => loadMore()}>
              Load older
            </Button>
            <a
              className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50"
              href="/chat"
            >
              Back
            </a>
          </div>
        </div>

        <div className="mt-4">{info ? <Alert kind={info.kind} message={info.text} /> : null}</div>

        <div className="mt-4 h-[420px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3">
          <div className="space-y-2">
            {messages.map((m) => (
              <div key={m.id} className="rounded-md border border-zinc-200 bg-white p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-medium text-zinc-700">{m.sender_user_id}</div>
                  <div className="text-[11px] text-zinc-500">{m.created_at}</div>
                </div>
                <div className="mt-1 text-sm text-zinc-900">{m.body}</div>
              </div>
            ))}
            {!messages.length ? <div className="text-sm text-zinc-600">No messages yet.</div> : null}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              emitTyping(true);
              if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
              typingTimerRef.current = window.setTimeout(() => emitTyping(false), 1000);
            }}
            placeholder="Write a message..."
          />
          <Button
            disabled={busy || !draft}
            onClick={async () => {
              setBusy(true);
              setInfo(null);
              try {
                const created = await sendMatchMessage(matchId, { body: draft });
                setMessages((prev) => [...prev, created]);
                setDraft("");
                emitTyping(false);
              } catch (e) {
                setInfo({ kind: "error", text: e instanceof Error ? e.message : "Failed to send message" });
              } finally {
                setBusy(false);
              }
            }}
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}

