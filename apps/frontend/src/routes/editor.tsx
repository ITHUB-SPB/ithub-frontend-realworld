import { createFileRoute, redirect } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

import * as types from "@repo/contract";
import { Navbar, Form, Input, Select, Typography, Textarea } from "@repo/ui";

export const Route = createFileRoute("/editor")({
  component: Editor,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function Editor() {
  const auth = useAuth();
  const navigate = Route.useNavigate();

  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewArticle),
    defaultValues: {
      tagList: [],
    },
  });

  const {
    data: tagsData,
    isPending: tagsPending,
    error: tagsError,
  } = useQuery<types.TagsResponse>({
    queryFn: apiClient.tags.all,
    queryKey: ["tag", "all"],
  });

  type CreateArticleInput = types.NewArticle & { accessToken: string };

  const { error, isPending, mutate } = useMutation<
    types.SingleArticleResponse,
    types.HTTPValidationError,
    CreateArticleInput
  >({
    mutationFn: apiClient.articles.create,
    onSuccess: (result) => {
      console.log(result);
      navigate({ to: "/article/$slug", params: { slug: result.article.slug } });
    },
  });

  const onSubmit = (data: types.NewArticle) => {
    mutate({
      title: data.title,
      description: data.description,
      body: data.body,
      tagList: data.tagList,
      accessToken: auth.user!.token!,
    });
  };

  if (tagsError) {
    return <div>{tagsError.message}</div>;
  }

  return (
    <>
      <Navbar
        logoutFn={() => {
          auth.logout();
          navigate({ to: "/login" });
        }}
        user={auth.user}
      />

      {isPending || tagsPending ? (
        <p>Loading...</p>
      ) : (
        <Form
          header={<Typography text="Создание статьи" variant="h2" />}
          onSubmit={handleSubmit(onSubmit)}
        >
          {error ? <p>Ошибка: {error.detail?.at(0)?.msg}</p> : null}

          <Input type="text" placeholder="Название" {...register("title")} />
          <p>{formState.errors.title?.message ?? ""}</p>

          <Input type="text" placeholder="Краткое описание" {...register("description")} />
          <p>{formState.errors.description?.message ?? ""}</p>

          <Textarea rows={5} placeholder="Текст статьи" {...register("body")} />
          <p>{formState.errors.body?.message ?? ""}</p>

          <label>
            Теги
            <Select multiple size={6} {...register("tagList")}>
              {tagsData?.tags?.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </Select>
          </label>
          <p>{formState.errors.tagList?.message ?? ""}</p>
        </Form>
      )}
    </>
  );
}
