import cn from "classnames";
import { Button } from "../button";
import defaultAvatar from "../default-avatar.svg?no-inline";
import { Tag, TagList } from "../tag";
import Typography from "../typography";

import classes from "./article.module.css";

type PreviewLinkProps = {
  className: string;
  children: React.ReactNode;
};

export interface ArticleCardProps {
  title: string;
  description: string;
  href?: string;
  renderLink?: (props: PreviewLinkProps) => React.ReactNode;
  createdAt?: string;
  tags: string[];
  author: {
    username: string;
    image?: string | null;
  };
  favoriteCount: number;
  favorited: boolean;
  favoriteDisabled?: boolean;
  handleFavorite?: () => void;
}

export default function ArticlePreview({
  title,
  description,
  href,
  renderLink,
  createdAt,
  tags,
  author,
  favorited,
  favoriteDisabled,
  favoriteCount,
  handleFavorite,
}: ArticleCardProps) {
  const profileHref = `/profile/${encodeURIComponent(author.username)}`;
  const PreviewLink = href ? "a" : "div";
  const previewLinkProps = {
    className: cn("preview-link", classes["preview-link"]),
    children: (
      <>
        <Typography variant="h1" text={title} />
        <Typography variant="regular-gray" text={description} />
        <div className={classes["preview-footer"]}>
          <span className={classes["read-more"]}>Read more...</span>
          {tags.length > 0 && (
            <TagList>
              {tags.map((tag) => (
                <Tag key={tag} label={tag} outline />
              ))}
            </TagList>
          )}
        </div>
      </>
    ),
  };

  return (
    <div className={cn("article-preview", classes["article-preview"])}>
      <div className={cn("article-meta", classes["article-meta"])}>
        <a href={profileHref}>
          <img src={author.image || defaultAvatar} alt={author.username} />
        </a>
        <div className={cn("info", classes.info)}>
          <a href={profileHref} className={cn("author", classes.author)}>
            {author.username}
          </a>
          {createdAt && (
            <time className={cn("date", classes.date)} dateTime={createdAt}>
              {new Date(createdAt).toLocaleDateString("en-US", {
                dateStyle: "medium",
                timeZone: "UTC",
              })}
            </time>
          )}
        </div>

        {handleFavorite && (
          <Button
            onClick={handleFavorite}
            disabled={favoriteDisabled}
            size="sm"
            filled={favorited}
            kind="primary"
            className="pull-xs-right"
            icon={<i className="ion-heart" aria-hidden="true"></i>}
            aria-label={favorited ? "Unfavorite Article" : "Favorite Article"}
            aria-pressed={favorited}
          >
            {favoriteCount}
          </Button>
        )}
      </div>

      {renderLink ? (
        renderLink(previewLinkProps)
      ) : (
        <PreviewLink href={href} {...previewLinkProps} />
      )}
    </div>
  );
}
