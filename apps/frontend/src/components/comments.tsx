import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewComment, type User } from "@repo/contract";
import { Button, CommentCard } from "@repo/ui";
import apiClient from "#/api/client";
import { Errors } from "./errors";

export function Comments({
  slug,
  token,
  user,
}: {
  slug: string;
  token: string | null;
  user: User | null;
}) {
  const queryClient = useQueryClient();
  const queryKey = ["comments", slug, token];
  const comments = useQuery({
    queryKey,
    queryFn: () => apiClient.comments.list(slug, token),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(NewComment),
  });
  const post = useMutation({
    mutationFn: (comment: NewComment) => apiClient.comments.create(slug, comment, token!),
    onSuccess: async () => {
      reset();
      await queryClient.invalidateQueries({ queryKey });
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) => apiClient.comments.remove(slug, id, token!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return (
    <>
      {user && token ? (
        <form className="card comment-form" onSubmit={handleSubmit((data) => post.mutate(data))}>
          <div className="card-block">
            <textarea
              className="form-control"
              placeholder="Write a comment..."
              rows={3}
              {...register("body")}
            />
          </div>
          <div className="card-footer">
            <img
              className="comment-author-img"
              src={user.image || "/avatars/default-avatar.svg"}
              alt=""
            />
            <Button kind="primary" size="sm" filled type="submit" disabled={post.isPending}>
              Post Comment
            </Button>
          </div>
        </form>
      ) : (
        <p>
          <Link to="/login">Sign in</Link> or <Link to="/register">sign up</Link> to add comments on
          this article.
        </p>
      )}
      <Errors
        messages={[
          errors.body?.message,
          post.error?.message,
          remove.error?.message,
          comments.error?.message,
        ]}
      />
      {comments.isPending && <p>Loading comments...</p>}
      {comments.data?.comments.map((comment) => (
        <CommentCard
          key={comment.id}
          body={comment.body}
          username={comment.author.username}
          image={comment.author.image}
          date={comment.createdAt}
          actions={
            user?.username === comment.author.username && (
              <button
                type="button"
                aria-label="Delete comment"
                disabled={remove.isPending}
                onClick={() => remove.mutate(comment.id)}
              >
                <i className="ion-trash-a" />
              </button>
            )
          }
        />
      ))}
    </>
  );
}
