import cn from "classnames";
import type { ComponentProps } from "react";
import classes from "./input.module.css";

export type InputProps = ComponentProps<"input">;

export default function Input({ type = "text", className, ...props }: InputProps) {
  return <input {...props} type={type} className={cn(classes.input, className)} />;
}
