import { Button } from "../button";
import Typography from "../typography";

import classes from "./article.module.css";

export interface ArticleCardProps {
    title: string;
    content: string;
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
    content,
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

                <button className="btn btn-outline-primary btn-sm pull-xs-right">
                    <i className="ion-heart"></i> 29
                </button>

                <Button
                    onClick={handleFavorite}
                    kind={favorited ? "outlined" : "primary"}
                    label={String(favoriteCount)}
                />
            </div>

            <a href="/article/how-to-build-webapps-that-scale" className={classes["preview-link"]}>
                <h1>How to build webapps that scale</h1>
                <p>This is the description for the post.</p>
                <span>Read more...</span>
                <ul className="tag-list">
                    <li className="tag-default tag-pill tag-outline">realworld</li>
                    <li className="tag-default tag-pill tag-outline">implementations</li>
                </ul>
            </a>

            <Typography variant="h2" text={title} />
            <Typography variant="regular-gray" text={content} />
        </div>
    );
}