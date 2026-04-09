import * as React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

const styles: Record<NonNullable<Props["variant"]>, string> = {
  primary: "bg-zinc-900 text-white hover:bg-zinc-800",
  secondary: "bg-white border border-zinc-300 hover:bg-zinc-50",
};

export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      className={[
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
        styles[variant],
        className ?? "",
      ].join(" ")}
      {...props}
    />
  );
}
