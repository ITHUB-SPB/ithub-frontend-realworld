import preview from "../../.storybook/preview";
import { Pagination } from "../components/pagination";
const meta = preview.meta({
  title: "UI/Pagination",
  component: Pagination,
  args: { pages: 4, page: 1, href: (page: number) => "/?page=" + page },
});
export const FirstPage = meta.story();
export const MiddlePage = meta.story({ args: { page: 2 } });
export const SinglePage = meta.story({ args: { pages: 1 } });
