import type { ReactNode } from "react";
import { Button } from "../button";
import Typography from "../typography";
import { TagList } from "../tag";
import classes from "./article.module.css";

type Author = {
  username: string;
  image?: string | null;
};

export function ArticleMeta({
  author,
  date,
  children,
}: {
  author: Author;
  date?: string;
  children?: ReactNode;
}) {
  const href = `/profile/${encodeURIComponent(author.username)}`;
  return (
    <div className={`article-meta ${classes["article-meta"]}`}>
      <a href={href} aria-label={author.username}>
        <img src={author.image || "/avatars/default-avatar.svg"} alt="" />
      </a>
      <div className={`info ${classes.info}`}>
        <a href={href} className={`author ${classes.author}`}>
          {author.username}
        </a>
        {date && (
          <time className={`date ${classes.date}`} dateTime={date}>
            {new Date(date).toLocaleDateString("en-US")}
          </time>
        )}
      </div>
      {children}
    </div>
  );
}

export interface ArticleCardProps {
  title: string;
  description: string;
  tags: string[];
  author: Author;
  favoriteCount: number;
  favorited: boolean;
  handleFavorite: () => void;
  href?: string;
  date?: string;
  pending?: boolean;
  children?: ReactNode;
}

export default function ArticleCard({
  title,
  description,
  tags,
  author,
  favorited,
  favoriteCount,
  handleFavorite,
  href,
  date,
  pending,
  children,
}: ArticleCardProps) {
  return (
    <div className={`article-preview ${classes["article-preview"]}`}>
      <ArticleMeta author={author} date={date}>
        <Button
          className="pull-xs-right"
          aria-label={favorited ? "Unfavorite article" : "Favorite article"}
          onClick={handleFavorite}
          disabled={pending}
          size="sm"
          filled={favorited}
          kind="primary"
        >
          <i className="ion-heart" /> {favoriteCount}
        </Button>
        {children}
      </ArticleMeta>
      <a href={href} className={`preview-link ${classes["preview-link"]}`}>
        <Typography variant="h1" text={title} />
        <Typography variant="regular-gray" text={description} />
        <span>Read more...</span>
        <TagList tags={tags} />
      </a>
    </div>
  );
}
