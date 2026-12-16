import type { PropsWithChildren } from "react";
import classes from "./tagList.module.css";

export interface TagListProps extends PropsWithChildren<{
  ariaLabel?: string;
}> {}

export default function TagList({ children, ariaLabel = "Tags" }: TagListProps) {
  return (
    <ul className={classes.list} aria-label={ariaLabel}>
      {children}
    </ul>
  );
}
