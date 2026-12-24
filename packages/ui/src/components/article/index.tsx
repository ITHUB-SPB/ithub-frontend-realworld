import type { ReactNode } from "react";
import { Avatar } from "./avatar";
import { Button } from "../button";
import { TagList } from "../tag";
import Typography from "../typography";
import "./article.css";

type Author = { username: string; image?: string | null };
export function ArticleMeta({
  author,
  createdAt,
  children,
}: {
  author: Author;
  createdAt: string;
  children?: ReactNode;
}) {
  const url = "/profile/" + encodeURIComponent(author.username);
  return (
    <div className="article-meta">
      <a href={url} aria-label={author.username}>
        <Avatar image={author.image} />
      </a>
      <div className="info">
        <a href={url} className="author">
          {author.username}
        </a>
        <time className="date" dateTime={createdAt}>
          {formatDate(createdAt)}
        </time>
      </div>
      {children}
    </div>
  );
}
export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
export interface ArticleCardProps {
  slug: string;
  createdAt: string;
  title: string;
  description: string;
  tags: string[];
  author: Author;
  favoriteCount: number;
  favorited: boolean;
  handleFavorite: () => void;
  busy?: boolean;
  editable?: boolean;
  draft?: boolean;
}
export default function ArticleCard(props: ArticleCardProps) {
  const slug = encodeURIComponent(props.slug);
  return (
    <div className="article-preview">
      <ArticleMeta author={props.author} createdAt={props.createdAt}>
        <Button
          className="pull-xs-right"
          kind="primary"
          size="sm"
          filled={props.favorited}
          aria-label={props.favorited ? "Unfavorite article" : "Favorite article"}
          aria-pressed={props.favorited}
          disabled={props.busy}
          onClick={props.handleFavorite}
        >
          ♥ {props.favoriteCount}
        </Button>
        {props.draft && <span className="draft-status">Draft · </span>}
        {props.editable && <a href={`/editor/${slug}`}>Edit Article</a>}
      </ArticleMeta>
      <a className="preview-link" href={`/article/${slug}`}>
        <Typography variant="h1" text={props.title} />
        <Typography variant="regular-gray" text={props.description} />
        <span>Read more...</span>
      </a>
      <TagList tags={props.tags} />
    </div>
  );
}
