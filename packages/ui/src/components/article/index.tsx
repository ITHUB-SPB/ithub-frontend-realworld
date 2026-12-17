import { Button } from "../button";
import Typography from "../typography";
import Tag from "../tag";
import TagList from "../tagList";

import classes from "./article.module.css";

export interface ArticleCardProps {
  slug: string;
  title: string;
  description: string;
  /** Список тэгов поста */
  tags: string[];
  author: {
    username: string;
    image?: string | null;
  };
  favoriteCount: number;
  favorited: boolean;
  editable: boolean;
  handleFavorite: () => void;
}

export default function ArticleCard({
  slug,
  title,
  description,
  tags,
  author,
  favorited,
  favoriteCount,
  editable = true,
  handleFavorite,
}: ArticleCardProps) {
  const profileUrl = `/profile/${encodeURIComponent(author.username)}`;

  return (
    <div className={classes["article-preview"]}>
      <div className={classes["article-meta"]}>
        <a href={profileUrl}>
          <img src={author.image || "http://i.imgur.com/Qr71crq.jpg"} alt={author.username} />
        </a>

        <div className={classes.info}>
          <a href={profileUrl} className={classes.author}>
            {author.username}
          </a>
          <span className={classes.date}>January 20th</span>
        </div>

        <div className={classes.favoriteButton}>
          {editable && (
            <a href={`/editor/${slug}`}>
              <Button size="sm" kind="primary">
                Edit
              </Button>
            </a>
          )}

          <Button
            onClick={handleFavorite}
            size="sm"
            filled={!favorited}
            kind="primary"
            // убедиться, что применятся классы btn-outline-primary и pull-xs-right
          >
            <>
              <i className="ion-heart" /> <span className={classes.counter}>{favoriteCount}</span>
            </>
          </Button>
        </div>
      </div>

      <a href={`/article/${slug}`} className={classes["preview-link"]}>
        <Typography variant="h1" text={title} />
        <Typography variant="regular-gray" text={description} />

        <span className={classes.readMore}>Read more...</span>

        <TagList>
          {tags.map((tag) => (
            <Tag key={tag} label={tag} variant="outline" />
          ))}
        </TagList>
      </a>
    </div>
  );
}
