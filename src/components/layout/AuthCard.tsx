import * as React from "react";

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-md px-6 py-16">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="text-lg font-semibold">{title}</div>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
