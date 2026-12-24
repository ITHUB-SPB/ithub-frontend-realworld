import { useState } from "react";
import { fn } from "storybook/test";

import preview from "../../.storybook/preview";
import ArticleCard from "../components/article";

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
    title: "Starting a reading group",
    slug: "starting-a-reading-group",
    createdAt: "2026-10-10",
    description: "Notes from our first meeting.",
    tags: ["books", "community"],
    favoriteCount: 64,
    favorited: false,
    handleFavorite: fn(),
  },
  render: (props) => {
    const [currentFavoritedCount, setFavoritedCount] = useState(props.favoriteCount);
    const [currentFavorited, setFavorited] = useState(props.favorited);

    const handleClick = () => {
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
