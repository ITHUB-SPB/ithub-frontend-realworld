import type { ReactNode } from "react";
import classes from "./tag.module.css";

export const tagClassName = `tag-default tag-pill ${classes["tag-default"]} ${classes["tag-pill"]}`;

export function TagList({ tags, children }: { tags?: string[]; children?: ReactNode }) {
  return (
    <ul className={`tag-list ${classes["tag-list"]}`}>
      {tags?.map((tag) => (
        <li key={tag} className={`${tagClassName} tag-outline ${classes["tag-outline"]}`}>
          {tag}
        </li>
      ))}
      {children}
    </ul>
  );
}
