import { Avatar } from "../article/avatar";
import { formatDate } from "../article";
import "./comment.css";
type CommentProps = {
  body: string;
  createdAt: string;
  author: { username: string; image?: string | null };
  onDelete?: () => void;
  busy?: boolean;
};
export function Comment({ body, createdAt, author, onDelete, busy }: CommentProps) {
  return (
    <div className="card">
      <div className="card-block">
        <p className="card-text">{body}</p>
      </div>
      <div className="card-footer">
        <a href={"/profile/" + encodeURIComponent(author.username)} className="comment-author">
          <Avatar image={author.image} className="comment-author-img" /> {author.username}
        </a>
        <time className="date-posted" dateTime={createdAt}>
          {formatDate(createdAt)}
        </time>
        {onDelete && (
          <span className="mod-options">
            <button type="button" aria-label="Delete comment" disabled={busy} onClick={onDelete}>
              <i className="ion-trash-a" aria-hidden="true">
                ×
              </i>
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
