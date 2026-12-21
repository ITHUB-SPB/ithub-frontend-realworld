import { Button } from "../button";
import defaultAvatar from "../default-avatar.svg?no-inline";
import "./comment.css";

type CommentProps = {
  body: string;
  createdAt: string;
  author: {
    username: string;
    image?: string | null;
  };
  onDelete?: () => void;
  deleteDisabled?: boolean;
};

export function Comment({ body, createdAt, author, onDelete, deleteDisabled }: CommentProps) {
  const profileHref = `/profile/${encodeURIComponent(author.username)}`;

  return (
    <div className="card">
      <div className="card-block">
        <p className="card-text">{body}</p>
      </div>
      <div className="card-footer">
        <a href={profileHref} className="comment-author">
          <img className="comment-author-img" src={author.image || defaultAvatar} alt="" />
          {author.username}
        </a>
        <time className="date-posted" dateTime={createdAt}>
          {new Date(createdAt).toLocaleDateString("en-US", {
            dateStyle: "medium",
            timeZone: "UTC",
          })}
        </time>
        {onDelete && (
          <span className="mod-options">
            <Button
              kind="danger"
              size="sm"
              onClick={onDelete}
              disabled={deleteDisabled}
              aria-label="Delete comment"
            >
              <i className="ion-trash-a" aria-hidden="true"></i>
            </Button>
          </span>
        )}
      </div>
    </div>
  );
}
