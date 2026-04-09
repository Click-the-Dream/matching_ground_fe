"use client";

import { useMemo, useState } from "react";
import { agentChat, type AgentChatResponse, type AgentCandidate } from "@/lib/api/agent";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { CandidateCard } from "@/components/chat/CandidateCard";

type ChatMsg = { role: "user" | "assistant"; text: string };

function extractCandidates(res: AgentChatResponse): AgentCandidate[] {
  if (Array.isArray(res.candidates) && res.candidates.length) return res.candidates;

  // Best-effort: scan tool outputs for candidates-like payloads.
  const candidates: AgentCandidate[] = [];
  for (const step of res.steps ?? []) {
    const out = step.output as any;
    const arr =
      (out && Array.isArray(out.candidates) && out.candidates) ||
      (out && Array.isArray(out.matches) && out.matches) ||
      null;
    if (Array.isArray(arr)) {
      for (const c of arr) {
        if (c && typeof c === "object" && typeof c.user_id === "string") candidates.push(c as AgentCandidate);
      }
    }
  }
  return candidates;
}

export function ChatThread() {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "info" | "error" | "success"; text: string } | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", text: "Tell me what kind of buddy you’re looking for (e.g. “I need a bicycle buddy”)." },
  ]);
  const [lastResult, setLastResult] = useState<AgentChatResponse | null>(null);

  const candidates = useMemo(() => (lastResult ? extractCandidates(lastResult) : []), [lastResult]);

  async function send() {
    if (!draft) return;
    const text = draft;
    setDraft("");
    setBusy(true);
    setMsg(null);
    setMessages((prev) => [...prev, { role: "user", text }]);
    try {
      const res = await agentChat({ message: text, debug: true });
      setLastResult(res);
      setMessages((prev) => [...prev, { role: "assistant", text: res.message }]);
      if (!extractCandidates(res).length) {
        setMsg({ kind: "info", text: "No candidates returned in this response." });
      }
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Agent request failed" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="text-sm font-semibold">Chat</div>
        <div className="mt-4 space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={[
                "max-w-[90%] rounded-2xl px-4 py-3 text-sm",
                m.role === "user"
                  ? "ml-auto bg-zinc-900 text-white"
                  : "mr-auto border border-zinc-200 bg-zinc-50 text-zinc-900",
              ].join(" ")}
            >
              {m.text}
            </div>
          ))}
        </div>

        {msg ? <div className="mt-4"><Alert kind={msg.kind} message={msg.text} /></div> : null}

        <div className="mt-5 flex gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message Matching Ground…"
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
          />
          <Button disabled={busy || !draft} onClick={send}>
            {busy ? "Sending…" : "Send"}
          </Button>
        </div>
      </div>

      {candidates.length ? (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-zinc-700">Matches</div>
          {candidates.map((c) => (
            <CandidateCard key={c.user_id} candidate={c} />
          ))}
        </div>
      ) : null}

      {lastResult ? (
        <details className="rounded-xl border border-zinc-200 bg-white p-4">
          <summary className="cursor-pointer text-sm font-medium text-zinc-800">Debug payload</summary>
          <pre className="mt-3 overflow-auto rounded-md border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-800">
            {JSON.stringify(lastResult, null, 2)}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

