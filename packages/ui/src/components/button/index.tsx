import React from "react";

import classes from "./button.module.css";

export interface ButtonProps {
  kind: "primary" | "secondary" | "danger";
  filled?: boolean;
  icon?: React.ReactElement;
  size?: "sm" | "md" | "lg";
  children?: React.ReactNode;
  onClick?: () => void;
  style?: React.CSSProperties;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export const Button = ({
  kind,
  filled = false,
  icon,
  type = "button",
  size = "md",
  children,
  disabled = false,
  onClick,
  style,
  className = "",
  "aria-label": label,
}: ButtonProps) => {
  const variant = filled ? `btn-${kind}` : `btn-outline-${kind}`;

  return (
    <button
      className={`btn btn-${size} ${variant} ${classes.btn} ${classes[`btn-${size}`]} ${classes[variant]} ${className}`}
      style={style}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
    >
      {icon}
      {children}
    </button>
  );
};
