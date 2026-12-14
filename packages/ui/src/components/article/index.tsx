import { Button } from "../button";
import Typography from "../typography";

import classes from "./article.module.css";

export interface ArticleCardProps {
    title: string;
    description: string;
    /** Список тэгов поста */
    tags: string[];
    author: {
        fullname: string;
        avatar: string;
    };
    favoriteCount: number;
    favorited: boolean;
    handleFavorite: () => void;
}

export default function ArticleCard({
    title,
    description,
    favorited,
    favoriteCount,
    handleFavorite,
}: ArticleCardProps) {
    return (
        <div className={classes['article-preview']}>
            <div className={classes['article-meta']}>
                <a href="/profile/eric-simons">
                    <img src="http://i.imgur.com/Qr71crq.jpg" />
                </a>
                <div className={classes.info}>
                    <a href="/profile/eric-simons" className={classes.author}>Eric Simons</a>
                    <span className={classes.date}>January 20th</span>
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

            <a href="/article/how-to-build-webapps-that-scale" className={classes["preview-link"]}>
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