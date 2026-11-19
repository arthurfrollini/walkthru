import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "quiet" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand font-semibold text-white hover:bg-brand-strong",
  secondary: "border border-line bg-surface text-ink hover:border-ink-soft",
  quiet: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  danger: "bg-fail font-semibold text-white hover:bg-fail/90",
};

export function buttonClass(variant: Variant = "secondary", size: "sm" | "md" = "md") {
  const sizing = size === "sm" ? "h-8 px-3 text-sm" : "h-11 px-5";
  return `inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-40 ${sizing} ${VARIANTS[variant]}`;
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" };

export function Button({ variant, size, className = "", type = "button", ...props }: Props) {
  return <button type={type} className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}
