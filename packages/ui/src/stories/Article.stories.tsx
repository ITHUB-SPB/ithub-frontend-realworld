import { useState } from "react";
import { fn } from "storybook/test";

import preview from "../../.storybook/preview";
import ArticleCard, { type ArticleCardProps } from "../components/article";

const meta = preview.meta({
  title: "UI/ArticleCard",
  component: ArticleCard,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  args: {
    author: {
      image: "/avatars/john-avatar.jpg",
      username: "John Lobster",
    },
    title: "How to build webapps that scale",
    description: "A few lessons from building your first app.",
    href: "/article/how-to-build-webapps-that-scale",
    date: "2026-01-20T12:00:00Z",
    tags: ["realworld", "javascript"],
    favoriteCount: 64,
    favorited: false,
    handleFavorite: fn(),
  },
  render: function ArticleStory(props: ArticleCardProps) {
    const [currentFavoritedCount, setFavoritedCount] = useState(props.favoriteCount);
    const [currentFavorited, setFavorited] = useState(props.favorited);

    const handleClick = () => {
      props.handleFavorite();
      setFavoritedCount((state) => (currentFavorited ? state - 1 : state + 1));
      setFavorited((state) => !state);
    };

    return (
      <ArticleCard
        {...props}
        favoriteCount={currentFavoritedCount}
        favorited={currentFavorited}
        handleFavorite={handleClick}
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
