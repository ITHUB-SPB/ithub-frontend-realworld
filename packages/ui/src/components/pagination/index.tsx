import type { ReactNode } from "react";
import classes from "./pagination.module.css";

export function Pagination({
  count,
  page,
  renderPage,
}: {
  count: number;
  page: number;
  renderPage: (page: number, className: string) => ReactNode;
}) {
  if (count < 2) return null;
  return (
    <nav className={`pagination ${classes.pagination}`} aria-label="Pagination">
      <ul>
        {Array.from({ length: count }, (_, index) => {
          const number = index + 1;
          const active = page === number ? `active ${classes.active}` : "";
          return (
            <li className={`page-item ${classes["page-item"]} ${active}`} key={number}>
              {renderPage(number, `page-link ${classes["page-link"]}`)}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
