import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./button.css";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  filled?: boolean;
  icon?: ReactNode;
}

export function Button({
  kind,
  size = "md",
  filled = false,
  icon,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`btn btn-${size} btn-${filled ? "" : "outline-"}${kind} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}
