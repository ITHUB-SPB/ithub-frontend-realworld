import cn from "classnames";
import classes from "./pagination.module.css";

type PageLinkProps = {
  href: string;
  children: React.ReactNode;
  isActive?: boolean;
  disabled?: boolean;
};

export function PageLink({
  href,
  children,
  isActive,
  disabled,
}: PageLinkProps) {
  const className = cn("page-link", classes["page-link"]);

  if (disabled) {
    return (
      <span className={cn(className, classes.disabled)} aria-disabled="true">
        {children}
      </span>
    );
  }

  return (
    <a
      className={className}
      href={href}
      aria-current={isActive ? "page" : undefined}
    >
      {children}
    </a>
  );
}

export function PageItem(props: PageLinkProps) {
  return (
    <li
      className={cn("page-item", classes["page-item"], {
        active: props.isActive,
        [classes.active]: props.isActive,
      })}
    >
      <PageLink {...props} />
    </li>
  );
}

export function Pagination({ children }: React.PropsWithChildren) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <ul className={classes.pagination}>{children}</ul>
    </nav>
  );
}
