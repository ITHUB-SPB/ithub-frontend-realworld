import { fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { CommentCard } from "../components/comment";

const meta = preview.meta({
  title: "UI/Comment",
  component: CommentCard,
  tags: ["autodocs"],
  decorators: [
    (Story: React.ComponentType) => (
      <div className="article-page">
        <Story />
      </div>
    ),
  ],
  args: {
    body: "Thanks for sharing this approach.",
    username: "John Doe",
    date: "2026-01-20T12:00:00Z",
    image: "/avatars/john-avatar.jpg",
  },
});

export const Reader = meta.story();

export const Author = meta.story({
  args: {
    image: null,
    actions: (
      <button type="button" aria-label="Delete comment" onClick={fn()}>
        <i className="ion-trash-a" />
      </button>
    ),
  },
});
