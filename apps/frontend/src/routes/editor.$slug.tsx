import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import apiClient from "#/api/client";

const editArticleSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  body: z.string().min(1),
});
type EditArticle = z.infer<typeof editArticleSchema>;

export const Route = createFileRoute("/editor/$slug")({
  beforeLoad: async ({ context, params }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
    const currentUser = context.user ?? (await apiClient.auth.me({ accessToken: context.accessToken })).user;
    const response = await apiClient.articles.one({ slug: params.slug });
    if (response.article.author.username !== currentUser.username) throw redirect({ to: "/" });
    return { article: response.article };
  },
  component: EditArticlePage,
});

function EditArticlePage() {
  const { slug } = Route.useParams();
  const { accessToken, article } = Route.useRouteContext();
  const { register, handleSubmit, formState } = useForm<EditArticle>({
    resolver: zodResolver(editArticleSchema),
    defaultValues: { 
      title: article.title, 
      description: article.description, 
      body: article.body },
  });
  const mutation = useMutation({
    mutationFn: (data: EditArticle) => apiClient.articles.update(slug, data, accessToken!),
  });

  return <main className="editor-page"><div className="container page">
    <h1>Edit article</h1>
    {mutation.error && <p>Ошибка: {mutation.error.message}</p>}
    {mutation.data && <p>Статья сохранена</p>}
    <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
      <input placeholder="Article Title" {...register("title")} />
      <p>{formState.errors.title?.message}</p>
      
      <input placeholder="What's this article about?" {...register("description")} />
      <p>{formState.errors.description?.message}</p>
     
      <textarea rows={8} placeholder="Write your article (in markdown)" {...register("body")} />
      <p>{formState.errors.body?.message}</p>
      <button disabled={mutation.isPending}>Save Article</button>
    </form>
  </div></main>;
}
