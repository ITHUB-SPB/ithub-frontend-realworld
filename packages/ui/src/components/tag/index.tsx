import cn from "classnames";
import classes from "./tag.module.css";

type TagProps = {
  label: React.ReactNode;
  href?: string;
  outline?: boolean;
};

export function Tag({ label, href, outline = false }: TagProps) {
  const className = cn("tag-default tag-pill", classes["tag-default"], classes["tag-pill"], {
    "tag-outline": outline,
    [classes["tag-outline"]]: outline,
  });

  return href ? (
    <a className={className} href={href}>
      {label}
    </a>
  ) : (
    <span className={className}>{label}</span>
  );
}

export function TagList({ children }: React.PropsWithChildren) {
  return <div className={cn("tag-list", classes["tag-list"])}>{children}</div>;
}
