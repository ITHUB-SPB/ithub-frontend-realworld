import { createFileRoute, redirect } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

import * as types from "@repo/contract";

export const Route = createFileRoute("/editor_/$slug")({
  component: EditArticle,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function EditArticle() {
  const { slug } = Route.useParams();
  const auth = useAuth();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();

  const {
    data: articleData,
    isPending: articlePending,
    error: articleError,
  } = useQuery<types.SingleArticleResponse>({
    queryFn: () => apiClient.articles.single({ slug }),
    queryKey: ["article", slug],
  });

  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.UpdateArticle),
    values: articleData
      ? {
          title: articleData.article.title,
          description: articleData.article.description,
          body: articleData.article.body,
        }
      : undefined,
  });

  type UpdateArticleInput = types.UpdateArticle & {
    accessToken: string;
    slug: string;
  };

  const { error, isPending, mutate } = useMutation<
    types.SingleArticleResponse,
    types.HTTPValidationError,
    UpdateArticleInput
  >({
    mutationFn: apiClient.articles.update,
    onSuccess: (result) => {
      console.log(result);
      queryClient.invalidateQueries({ queryKey: ["article", slug] });
      navigate({
        to: "/article/$slug",
        params: { slug: result.article.slug },
      });
    },
  });

  const onSubmit = (data: types.UpdateArticle) => {
    mutate({
      title: data.title,
      description: data.description,
      body: data.body,
      slug,
      accessToken: auth.user!.token!,
    });
  };

  if (articlePending) {
    return <div className="p-8">Загрузка статьи...</div>;
  }

  if (articleError) {
    return <div className="p-8">Ошибка загрузки: {articleError.message}</div>;
  }

  return (
    <div className="p-8">
      <h1>Редактировать статью</h1>
      {isPending ? (
        <p>Сохранение изменений...</p>
      ) : (
        <form method="post" onSubmit={handleSubmit(onSubmit)}>
          {error ? <p>Ошибка: {error.detail?.at(0)?.msg}</p> : null}

          <input type="text" placeholder="Название" {...register("title")} />
          <p>{formState.errors.title?.message ?? ""}</p>

          <input type="text" placeholder="Краткое описание" {...register("description")} />
          <p>{formState.errors.description?.message ?? ""}</p>

          <textarea rows={8} placeholder="Текст статьи" {...register("body")} />
          <p>{formState.errors.body?.message ?? ""}</p>

          <button type="submit">Сохранить статью</button>
        </form>
      )}
    </div>
  );
}
