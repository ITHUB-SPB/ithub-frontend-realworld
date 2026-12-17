import { Button } from "../button";
import Typography from "../typography";

import classes from "./article.module.css";

export interface ArticleCardProps {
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
  handleFavorite: () => void;
}

export default function ArticleCard({
  title,
  description,
  author,
  favorited,
  favoriteCount,
  handleFavorite,
}: ArticleCardProps) {
  return (
    <div className={classes["article-preview"]}>
      <div className={classes["article-meta"]}>
        <a href="/profile/$username">
          <img src={author.image} />
        </a>
        <div className={classes.info}>
          <a href="/profile/$username" className={classes.author}>
            {author.username}
          </a>  
          <span className={classes.date}>{}</span>
        </div>
        <Button
          onClick={handleFavorite}
          size="sm"
          filled={!favorited}
          kind="primary"
          // убедиться, что применятся классы btn-outline-primary и pull-xs-right
        >
          <>
            <i className="ion-heart"></i> {String(favoriteCount)}
          </>
        </Button>
      </div>

      <a
        href="/article/how-to-build-webapps-that-scale"
        className={classes["preview-link"]}
      >
        <Typography variant="h1" text={title} />
        <Typography variant="regular-gray" text={description} />

        <span>Read more...</span>
        <ul className="tag-list">
          <li className="tag-default tag-pill tag-outline">realworld</li>
          <li className="tag-default tag-pill tag-outline">implementations</li>
        </ul>
      </a>
    </div>
  );
}
