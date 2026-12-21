import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import preview from "../../.storybook/preview";
import ArticlePreview from "../components/article";

const meta = preview.meta({
  title: "UI/ArticlePreview",
  component: ArticlePreview,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  args: {
    author: {
      image: "/avatars/john-avatar.jpg",
      username: "John Doe",
    },
    href: "/article/how-to-build-webapps-that-scale",
    createdAt: "2026-01-20",
    title: "How to build webapps that scale",
    description: "A few tips for building web applications.",
    tags: ["realworld", "webdev"],
    favoriteCount: 64,
    favorited: false,
    handleFavorite: fn(),
  },
  render: function Render(props) {
    const [, updateArgs] = useArgs();

    return (
      <ArticlePreview
        {...props}
        handleFavorite={() => {
          props.handleFavorite?.();
          updateArgs({
            favorited: !props.favorited,
            favoriteCount: props.favoriteCount + (props.favorited ? -1 : 1),
          });
        }}
      />
    );
  },
});

export const Primary = meta.story();

export const Favorited = meta.story({
  args: {
    favorited: true,
  },
});

export const WithoutTags = meta.story({
  args: {
    tags: [],
  },
});

export const Draft = meta.story({
  render: (props) => <ArticlePreview {...props} handleFavorite={undefined} />,
});
