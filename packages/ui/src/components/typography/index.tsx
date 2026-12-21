import classes from "./typography.module.css";

export interface TypographyProps {
  /** Отображение */
  variant?: "h1" | "h2" | "h4" | "regular" | "regular-bold" | "regular-gray";
  text: string;
}

export default function Typography({ variant = "regular", text }: TypographyProps) {
  const Element = variant === "h1" || variant === "h2" || variant === "h4" ? variant : "p";
  const className = `${classes.typography} ${classes[`typography--${variant}`]}`;

  return <Element className={className}>{text}</Element>;
}
