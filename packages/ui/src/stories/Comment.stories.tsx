import preview from "../../.storybook/preview";
import { fn } from "storybook/test";
import { Comment } from "../components/comment";
const meta = preview.meta({
  title: "UI/Comment",
  component: Comment,
  args: {
    body: "I would love to join the next meeting.",
    author: { username: "Morgan" },
    createdAt: "2026-10-10",
  },
});
export const Reader = meta.story();
export const Own = meta.story({ args: { onDelete: fn() } });
