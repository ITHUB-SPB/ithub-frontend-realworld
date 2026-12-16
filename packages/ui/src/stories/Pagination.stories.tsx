import { fn } from "storybook/test";
import preview from "../../.storybook/preview";
import Pagination from "../components/pagination";

const meta = preview.meta({
  title: "UI/Pagination",
  component: Pagination,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    currentPage: {
      control: { type: "number", min: 1 },
    },
    totalPages: {
      control: { type: "number", min: 1 },
    },
    onPageChange: {
      control: false,
    },
  },
  args: {
    currentPage: 1,
    totalPages: 5,
    onPageChange: fn(),
  },
});

export const FirstPage = meta.story();

export const MiddlePage = meta.story({
  args: {
    currentPage: 3,
  },
});

export const LastPage = meta.story({
  args: {
    currentPage: 5,
  },
});

export const SinglePage = meta.story({
  args: {
    currentPage: 1,
    totalPages: 1,
  },
});
