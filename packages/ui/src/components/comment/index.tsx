import type { ReactNode } from "react";
import "./comment.css";

export function CommentCard({
  body,
  username,
  image,
  date,
  actions,
}: {
  body: string;
  username: string;
  image?: string | null;
  date: string;
  actions?: ReactNode;
}) {
  const href = `/profile/${encodeURIComponent(username)}`;
  return (
    <div className="card">
      <div className="card-block">
        <p className="card-text">{body}</p>
      </div>
      <div className="card-footer">
        <a href={href} className="comment-author" aria-label={username}>
          <img src={image || "/avatars/default-avatar.svg"} className="comment-author-img" alt="" />
        </a>{" "}
        <a href={href} className="comment-author">
          {username}
        </a>
        <time className="date-posted" dateTime={date}>
          {new Date(date).toLocaleDateString("en-US")}
        </time>
        {actions && <span className="mod-options">{actions}</span>}
      </div>
    </div>
  );
}
