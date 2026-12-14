import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewArticle, type NewArticle as Article } from "@repo/contract";
import apiClient from "#/api/client";

export const Route = createFileRoute("/editor")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
  },
  component: Editor,
});

function Editor() {
  const { accessToken } = Route.useRouteContext();
  const { register, handleSubmit, formState } = useForm<Article>({
    resolver: zodResolver(NewArticle),
    defaultValues: { tagList: [] },
  });
  const mutation = useMutation({
    mutationFn: (article: Article) => apiClient.articles.create(article, accessToken!),
  });

  return (
    <main className="container page editor-page">
      <h1>New Article</h1>
      {mutation.error && (
        <ul className="error-messages" role="alert">
          <li>{mutation.error.message}</li>
        </ul>
      )}
      {mutation.data && (
        <p className="status-message" role="status">
          Published: {mutation.data.article.title}
        </p>
      )}
      <form className="entry-form" onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <fieldset disabled={mutation.isPending}>
          <label>
            Title
            <input
              placeholder="Article Title"
              aria-invalid={Boolean(formState.errors.title)}
              {...register("title")}
            />
            {formState.errors.title && (
              <small className="field-error" role="alert">
                {formState.errors.title.message}
              </small>
            )}
          </label>
          <label>
            Description
            <input
              placeholder="What's this article about?"
              aria-invalid={Boolean(formState.errors.description)}
              {...register("description")}
            />
            {formState.errors.description && (
              <small className="field-error" role="alert">
                {formState.errors.description.message}
              </small>
            )}
          </label>
          <label>
            Article
            <textarea
              rows={8}
              placeholder="Write your article (in markdown)"
              aria-invalid={Boolean(formState.errors.body)}
              {...register("body")}
            />
            {formState.errors.body && (
              <small className="field-error" role="alert">
                {formState.errors.body.message}
              </small>
            )}
          </label>
          <label>
            Tags <span className="label-note">(comma-separated)</span>
            <input
              placeholder="Enter tags"
              {...register("tagList", {
                setValueAs: (value: string | string[]) =>
                  Array.isArray(value)
                    ? value
                    : value
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter(Boolean),
              })}
            />
          </label>
          <button type="submit">{mutation.isPending ? "Publishing…" : "Publish Article"}</button>
        </fieldset>
      </form>
    </main>
  );
}
