import { fn } from "storybook/test";

import preview from "../../.storybook/preview";
import { Comment } from "../components/comment";

const meta = preview.meta({
  title: "UI/Comment",
  component: Comment,
  tags: ["autodocs"],
  args: {
    body: "Thanks for sharing these tips!",
    createdAt: "2026-01-20",
    author: {
      username: "John Doe",
      image: "/avatars/john-avatar.jpg",
    },
  },
});

export const Default = meta.story();

export const OwnComment = meta.story({
  args: {
    author: {
      username: "Jane Doe",
      image: null,
    },
    onDelete: fn(),
  },
});
