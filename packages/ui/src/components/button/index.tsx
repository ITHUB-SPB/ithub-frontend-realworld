import cn from "classnames";
import type { ComponentPropsWithoutRef, ReactElement } from "react";

import classes from "./button.module.css";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  kind: "primary" | "secondary" | "danger";
  filled?: boolean;
  icon?: ReactElement;
  size?: "sm" | "md" | "lg";
}

export const Button = ({
  kind,
  filled = false,
  icon,
  type = "button",
  size = "md",
  children,
  className,
  ...props
}: ButtonProps) => {
  const variant = filled ? `btn-${kind}` : `btn-outline-${kind}`;

  return (
    <button
      {...props}
      className={cn(
        "btn",
        variant,
        classes.btn,
        classes[`btn-${size}`],
        classes[variant],
        className,
      )}
      type={type}
    >
      {icon && <>{icon} </>}
      {children}
    </button>
  );
};
