import classes from "./pagination.module.css";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages < 1) {
    return null;
  }

  return (
    <ul className={classes.pagination} aria-label="Pagination">
      {Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        const isActive = page === currentPage;

        return (
          <li key={page} className={[classes.pageItem, isActive ? classes.active : ""].join(" ")}>
            <a
              href={`?page=${page}`}
              className={classes.pageLink}
              aria-current={isActive ? "page" : undefined}
              onClick={(event) => {
                event.preventDefault();

                if (!isActive) {
                  onPageChange(page);
                }
              }}
            >
              {page}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
