import type { PropsWithChildren } from "react";
import "./pagination.css";
export function PageLink({ href, page, active }: { href: string; page: number; active?: boolean }) {
  return (
    <a href={href} className="page-link" aria-current={active ? "page" : undefined}>
      {page}
    </a>
  );
}
export function PageItem({ active, children }: PropsWithChildren<{ active: boolean }>) {
  return <li className={"page-item" + (active ? " active" : "")}>{children}</li>;
}
export function Pagination({
  pages,
  page,
  href,
}: {
  pages: number;
  page: number;
  href: (page: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Article pages">
      <ul className="pagination">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <PageItem key={n} active={n === page}>
            <PageLink href={href(n)} page={n} active={n === page} />
          </PageItem>
        ))}
      </ul>
    </nav>
  );
}
