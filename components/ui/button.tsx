import Link from "next/link";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  asChild?: false;
};

type ButtonLinkProps = React.ComponentProps<typeof Link> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  asChild: true;
  children: React.ReactNode;
};

function buttonClass(variant = "primary", size = "md", className?: string) {
  return cn(
    "focus-ring inline-flex items-center justify-center gap-2 rounded-md font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
    size === "sm" ? "h-9 px-3 text-sm" : "h-11 px-4 text-sm",
    variant === "primary" && "bg-brand-700 text-white hover:bg-brand-600",
    variant === "secondary" && "border border-line bg-white text-ink hover:bg-brand-50",
    variant === "ghost" && "text-muted hover:bg-brand-50 hover:text-ink",
    variant === "danger" && "border border-red-200 bg-white text-red-700 hover:bg-red-50",
    className
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps | ButtonLinkProps>(function Button(props, ref) {
  const { variant = "primary", size = "md", className } = props;

  if ("asChild" in props && props.asChild) {
    const { asChild, children, ...linkProps } = props;
    return (
      <Link className={buttonClass(variant, size, className)} {...linkProps}>
        {children}
      </Link>
    );
  }

  const { asChild, ...buttonProps } = props as ButtonProps;
  return <button ref={ref} className={buttonClass(variant, size, className)} {...buttonProps} />;
});
