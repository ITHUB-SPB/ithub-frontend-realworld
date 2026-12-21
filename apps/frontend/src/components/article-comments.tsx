import { useState } from "react";
import { Link, useRouteContext } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Comment, defaultAvatar } from "@repo/ui";
import apiClient from "#/api/client";
import { FormErrors } from "./form-layout";

export function ArticleComments({ slug }: { slug: string }) {
  const { user } = useRouteContext({ from: "__root__" });
  const token = user?.token ?? null;
  const [body, setBody] = useState("");
  const queryClient = useQueryClient();
  const queryKey = ["comments", slug, token];

  const comments = useQuery({ queryKey, queryFn: () => apiClient.comments.all(slug, token) });
  const post = useMutation({
    mutationFn: ({ body, token }: { body: string; token: string }) =>
      apiClient.comments.create(slug, body, token),
    onSuccess: () => {
      setBody("");
      return queryClient.invalidateQueries({ queryKey });
    },
  });
  const remove = useMutation({
    mutationFn: ({ id, token }: { id: number; token: string }) =>
      apiClient.comments.delete(slug, id, token),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return (
    <>
      {user ? (
        <form
          className="card comment-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (body.trim() && !post.isPending)
              post.mutate({ body: body.trim(), token: user.token });
          }}
        >
          <div className="card-block">
            <textarea
              name="body"
              className="form-control"
              rows={3}
              placeholder="Write a comment..."
              aria-label="Comment"
              value={body}
              disabled={post.isPending}
              onChange={(event) => setBody(event.target.value)}
            />
          </div>
          <div className="card-footer">
            <img className="comment-author-img" src={user.image || defaultAvatar} alt="" />
            <Button
              kind="primary"
              filled
              size="sm"
              type="submit"
              disabled={post.isPending || !body.trim()}
            >
              Post Comment
            </Button>
          </div>
        </form>
      ) : (
        <p>
          <Link to="/login">Sign in</Link> or <Link to="/register">sign up</Link> to add comments.
        </p>
      )}
      <FormErrors
        messages={[comments.error?.message, post.error?.message, remove.error?.message]}
      />
      {comments.isPending && <p role="status">Loading comments...</p>}
      {comments.data?.comments.map((comment) => (
        <Comment
          key={comment.id}
          body={comment.body}
          createdAt={comment.createdAt}
          author={comment.author}
          deleteDisabled={remove.isPending}
          onDelete={
            user && user.username === comment.author.username
              ? () => remove.mutate({ id: comment.id, token: user.token })
              : undefined
          }
        />
      ))}
    </>
  );
}
