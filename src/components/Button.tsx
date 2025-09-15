// src/components/Button.tsx
import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
};

const cls = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(" ");

const stylesBy = {
  variant: {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300",
    ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
  },
  size: {
    sm: "text-sm px-3 py-1.5",
    md: "text-base px-4 py-2",
    lg: "text-lg px-5 py-3",
  },
};

export default function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: Props) {
  return (
    <button
      className={cls(
        "inline-flex items-center justify-center rounded-md transition-colors border border-transparent",
        stylesBy.variant[variant],
        stylesBy.size[size],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
