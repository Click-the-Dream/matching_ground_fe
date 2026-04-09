"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type WsState = "idle" | "connecting" | "open" | "closed" | "error";

export function useWebSocket(url: string | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, setState] = useState<WsState>("idle");
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useMemo(() => {
    return (payload: unknown) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(typeof payload === "string" ? payload : JSON.stringify(payload));
    };
  }, []);

  useEffect(() => {
    if (!url) return;
    setState("connecting");
    setError(null);
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setState("open");
    ws.onclose = () => setState("closed");
    ws.onerror = () => {
      setState("error");
      setError("WebSocket error");
    };
    ws.onmessage = (ev) => setLastMessage(String(ev.data));

    return () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    };
  }, [url]);

  return { state, send, lastMessage, error };
}
