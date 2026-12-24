import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@repo/contract";
import { Comment, Avatar, Button } from "@repo/ui";
import api from "../api/client";
import { Errors } from "./forms";

export function Comments({ slug, user }: { slug: string; user: User | null }) {
  const [body, setBody] = useState("");
  const cache = useQueryClient();
  const key = ["comments", slug, user?.token];
  const query = useQuery({
    queryKey: key,
    queryFn: () => api.comments.list(slug, user?.token ?? null),
  });
  const post = useMutation({
    mutationFn: () => api.comments.create(slug, body.trim(), user!.token),
    onSuccess: () => {
      setBody("");
      return cache.invalidateQueries({ queryKey: key });
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.comments.delete(slug, id, user!.token),
    onSuccess: () => cache.invalidateQueries({ queryKey: key }),
  });
  return (
    <section aria-label="Comments">
      {user ? (
        <form
          className="card comment-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (body.trim()) post.mutate();
          }}
        >
          <div className="card-block">
            <textarea
              className="form-control"
              rows={3}
              placeholder="Write a comment..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              disabled={post.isPending}
            />
          </div>
          <div className="card-footer">
            <Avatar image={user.image} className="comment-author-img" />
            <Button
              kind="primary"
              size="sm"
              filled
              type="submit"
              disabled={!body.trim() || post.isPending}
            >
              Post Comment
            </Button>
          </div>
        </form>
      ) : (
        <p>
          <a href="/login">Sign in</a> or <a href="/register">sign up</a> to add comments on this
          article.
        </p>
      )}
      <Errors error={post.error ?? remove.error ?? query.error} />
      {query.data?.comments
        .filter((c) => !c.author.is_banned && !c.author.isBanned)
        .map((comment) => (
          <Comment
            key={comment.id}
            {...comment}
            busy={remove.isPending}
            onDelete={
              user?.username === comment.author.username
                ? () => remove.mutate(comment.id)
                : undefined
            }
          />
        ))}
    </section>
  );
}
