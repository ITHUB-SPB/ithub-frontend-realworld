import preview from "../../.storybook/preview";
import { Pagination } from "../components/pagination";

const meta = preview.meta({
  title: "UI/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  args: {
    count: 4,
    renderPage: (page: number, className: string) => (
      <a href={`/?page=${page}`} className={className}>
        {page}
      </a>
    ),
  },
});

export const FirstPage = meta.story({ args: { page: 1 } });

export const SelectedPage = meta.story({ args: { page: 3 } });
