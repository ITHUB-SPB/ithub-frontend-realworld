import { zodResolver } from "@hookform/resolvers/zod";
import { NewArticle } from "@repo/contract";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import apiClient from "#/api/client";

export const Route = createFileRoute("/_authenticated/editor")({
  component: Editor,
});

function Editor() {
  const { session } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(NewArticle),
    defaultValues: { title: "", description: "", body: "", tagList: [] },
  });
  const publication = useMutation({
    mutationFn: (article: NewArticle) => apiClient.articles.create(session.accessToken, article),
    onSuccess: () => {
      reset();
      return queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });

  return (
    <main className="route-page editor-page">
      <h1>New Article</h1>
      {publication.data && (
        <p role="status">
          Published: {publication.data.article.title}.{" "}
          <Link to="/profile/$username" params={{ username: session.user.username }}>
            View your articles
          </Link>
        </p>
      )}
      <form noValidate onSubmit={handleSubmit((article) => publication.mutate(article))}>
        {publication.error && (
          <p className="error-messages" role="alert">
            {publication.error.message}
          </p>
        )}
        <fieldset disabled={publication.isPending}>
          <label>
            Title <input type="text" {...register("title")} />
            {errors.title && <small role="alert">Enter a title.</small>}
          </label>
          <label>
            Description <input type="text" {...register("description")} />
            {errors.description && <small role="alert">Enter a description.</small>}
          </label>
          <label>
            Article <textarea rows={8} {...register("body")} />
            {errors.body && <small role="alert">Enter the article text.</small>}
          </label>
          <label>
            Tags (comma-separated)
            <input
              type="text"
              placeholder="Enter tags"
              {...register("tagList", {
                setValueAs: (value: string | string[]) =>
                  typeof value === "string"
                    ? [
                        ...new Set(
                          value
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter(Boolean),
                        ),
                      ]
                    : value,
              })}
            />
          </label>
          <button type="submit">{publication.isPending ? "Publishing…" : "Publish Article"}</button>
        </fieldset>
      </form>
    </main>
  );
}
