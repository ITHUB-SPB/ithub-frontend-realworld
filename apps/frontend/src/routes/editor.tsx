import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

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
  const newArticleSchema = types.NewArticle.extend({
    tagList: z.string(),
  });
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(newArticleSchema),
  });
  const navigate = Route.useNavigate();
  const { error, isPending, mutate } = useMutation<
    types.NewArticleRequest,
    types.HTTPValidationError,
    types.NewArticle & { token: string }
  >({
    mutationFn: apiClient.editor,
    onSuccess: () => {
      console.log("yupee");
      navigate({ to: "/" });
    },
  });

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form
      method="post"
      //   onSubmit={handleSubmit((data) => {
      //     mutate(data);
      //     console.log("btn clicked")
      //   })}
      onSubmit={handleSubmit(
        (data) => {
          mutate({
            ...data,
            tagList: data.tagList.split(","),
            token: accessToken!,
          });
          console.log("valid", data);
        },
        (errors) => {
          console.log("invalid", errors);
        },
      )}
    >
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg ?? ""}</p> : null}

      <input type="text" placeholder="title" {...register("title")} />
      <p> {formState.errors.title?.message ?? ""}</p>
      <input type="text" placeholder="desc" {...register("description")} />
      <input type="text" placeholder="body" {...register("body")} />
      <input type="text" placeholder="tags" {...register("tagList")} />
      <button type="submit">post</button>
    </form>
  );
}
