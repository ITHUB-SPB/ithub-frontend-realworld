import preview from "../../.storybook/preview";
import { PageItem, Pagination } from "../components/pagination";

const meta = preview.meta({
  title: "UI/Pagination",
  component: Pagination,
  tags: ["autodocs"],
});

export const FirstPage = meta.story({
  args: {
    children: (
      <>
        <PageItem href="/?page=1" isActive>
          1
        </PageItem>
        <PageItem href="/?page=2">2</PageItem>
        <PageItem href="/?page=3">3</PageItem>
      </>
    ),
  },
});

export const SecondPage = meta.story({
  args: {
    children: (
      <>
        <PageItem href="/?page=1">1</PageItem>
        <PageItem href="/?page=2" isActive>
          2
        </PageItem>
        <PageItem href="/?page=3">3</PageItem>
      </>
    ),
  },
});
