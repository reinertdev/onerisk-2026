import type { ButtonHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";

export default function Button({ className, variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const variants: Record<Variant, string> = {
    primary: "bg-brand text-white hover:bg-brand-light shadow-sm",
    secondary: "bg-white text-brand border border-slate-200 hover:bg-slate-50",
    outline: "border border-brand text-brand bg-transparent hover:bg-brand hover:text-white",
    ghost: "text-slate-600 hover:bg-slate-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
    accent: "bg-brand-accent text-brand hover:bg-[#c6a22f]",
  };
  return <button className={twMerge("inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60", variants[variant], className)} {...props} />;
}
