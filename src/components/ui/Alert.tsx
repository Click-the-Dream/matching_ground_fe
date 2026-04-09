export function Alert({
  kind = "info",
  message,
}: {
  kind?: "info" | "error" | "success";
  message: string;
}) {
  const styles =
    kind === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : kind === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-zinc-200 bg-zinc-50 text-zinc-800";
  return <div className={`rounded-md border px-3 py-2 text-sm ${styles}`}>{message}</div>;
}
