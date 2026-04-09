"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "@/lib/auth/tokens";
import { AppShell } from "@/components/layout/AppShell";
import { ChatThread } from "@/components/chat/ChatThread";

export default function Home() {
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    setAuthed(Boolean(getAccessToken()));
  }, []);

  useEffect(() => {
    if (authed === false) router.replace("/auth/login");
  }, [authed, router]);

  if (authed === null) return null;
  if (authed === false) return null;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <ChatThread />
      </div>
    </AppShell>
  );
}
