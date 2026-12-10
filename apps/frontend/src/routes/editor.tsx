import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as types from "@repo/contract";
import apiClient from "#/api/client";

export const Route = createFileRoute("/editor")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) {
      throw redirect({ to: "/login" });
    }
  },
  component: Editor,
});

function Editor() {
  const { accessToken } = Route.useRouteContext();
  const [tagsInput, setTagsInput] = useState("");

  const { register, formState, handleSubmit, reset } = useForm({
    resolver: zodResolver(types.NewArticle),
    defaultValues: { title: "", description: "", body: "", tagList: [] },
  });

    const { data: tagsData, error: tagsError, isPending: tagsIsPending } = useQuery<types.TagsResponse>({
      queryFn: apiClient.tags.all,
      queryKey: ['tag', 'all'] 
    })

    console.log(tagsData)
  

  const { error, isPending, data, mutate } = useMutation<
    types.SingleArticleResponse,
    Error,
    types.NewArticle
  >({
    mutationFn: (article) =>
      apiClient.articles.create({ article, accessToken: accessToken ?? "" }),
    onSuccess: () => {
      reset();
      setTagsInput("");
    },
  });

  const onSubmit = handleSubmit((article) => {
    const tagList = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    mutate({ ...article, tagList });
  });

  if (isPending) {
    return <p>Публикация...</p>;
  }

  return (
    <div className="editor-page">
      <h1>New Article</h1>

      {error ? <p className="error-messages">Ошибка: {error.message}</p> : null}
      {data ? <p>Статья создана: {data.article.title}</p> : null}

      <form onSubmit={onSubmit}>
        <fieldset>
          <fieldset className="form-group">
            <input
              className="form-control form-control-lg"
              type="text"
              placeholder="Article Title"
              {...register("title")}
            />
            <p>{formState.errors.title?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="What's this article about?"
              {...register("description")}
            />
            <p>{formState.errors.description?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <textarea
              className="form-control"
              rows={8}
              placeholder="Write your article (in markdown)"
              {...register("body")}
            />
            <p>{formState.errors.body?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="Enter tags"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
            />
          </fieldset>

          <button className="btn btn-lg pull-xs-right btn-primary" type="submit">
            Publish Article
          </button>
        </fieldset>
      </form>
    </div>
  );
}
