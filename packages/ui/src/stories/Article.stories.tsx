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
  argTypes: {
    author: { control: "object" },
    tags: { control: "object" },
    handleFavorite: { control: false },
  },
  args: {
    author: {
      username: "John Lobster",
      image: "../../public/avatars/john-avatar.jpg",
    },
    title: "This is text",
    description: "This is text",
    tags: ["tag", "readworld", "implementation"],
    favoriteCount: 64,
    favorited: false,
    handleFavorite: fn(),
  },
  render: (props) => {
    const [currentFavoritedCount, setFavoritedCount] = useState(props.favoriteCount);
    const [currentFavorited, setFavorited] = useState(props.favorited);

    const handleClick = () => {
      setFavoritedCount((count) => (currentFavorited ? count - 1 : count + 1));
      setFavorited((value) => !value);
      props.handleFavorite();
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
