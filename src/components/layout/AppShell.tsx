"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { clearTokens, getAccessToken } from "@/lib/auth/tokens";
import { Button } from "@/components/ui/Button";
import { IconChat, IconPeople, IconProfile } from "@/components/ui/Icons";

type NavItem = { href: string; label: string; icon: React.ReactNode };

const NAV: NavItem[] = [
  { href: "/chat", label: "Chat", icon: <IconChat /> },
  { href: "/profile", label: "Profile", icon: <IconProfile /> },
  { href: "/people", label: "People", icon: <IconPeople /> },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const active = useMemo(() => {
    if (!pathname) return null;
    if (pathname.startsWith("/people")) return "/people";
    if (pathname.startsWith("/profile")) return "/profile";
    if (pathname.startsWith("/chat")) return "/chat";
    return "/chat";
  }, [pathname]);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) router.replace("/auth/login");
  }, [router]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto flex max-w-6xl gap-6 px-6 py-6">
        <aside className="w-14 shrink-0">
          <div className="sticky top-6 flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                title={n.label}
                className={[
                  "flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100",
                  active === n.href ? "bg-zinc-100 text-zinc-900" : "",
                ].join(" ")}
              >
                {n.icon}
              </a>
            ))}
            <div className="mt-2 w-full border-t border-zinc-200 pt-2">
              <Button
                variant="secondary"
                className="h-10 w-10 p-0"
                onClick={() => {
                  clearTokens();
                  router.push("/auth/login");
                }}
                title="Logout"
              >
                <span className="text-xs font-semibold">⎋</span>
              </Button>
            </div>
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

