import type { ReactNode } from "react";
import "./tag.css";

export function Tag({ children, href }: { children: ReactNode; href?: string }) {
  return href ? (
    <a href={href} className="tag-default tag-pill">
      {children}
    </a>
  ) : (
    <span className="tag-default tag-pill tag-outline">{children}</span>
  );
}
export function TagList({ tags, linked = false }: { tags: string[]; linked?: boolean }) {
  return (
    <div className="tag-list">
      {tags.map((tag) => (
        <Tag key={tag} href={linked ? "/tag/" + encodeURIComponent(tag) : undefined}>
          {tag}
        </Tag>
      ))}
    </div>
  );
}
