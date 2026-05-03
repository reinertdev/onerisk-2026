import type * as React from "react";
import { twMerge } from "tailwind-merge";

export default function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={twMerge("rounded-3xl border border-white/70 bg-white/88 p-6 shadow-[0_18px_50px_rgba(4,18,56,0.08)] backdrop-blur", className)}>{children}</div>;
}
