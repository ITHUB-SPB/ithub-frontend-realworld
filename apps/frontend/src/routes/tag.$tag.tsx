import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as z from "zod";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

const tagSearchSchema = z.object({ page: z.number().positive().int().default(1) });

export const Route = createFileRoute("/tag/$tag")({
  validateSearch: tagSearchSchema,
  component: TagPage,
});

function TagPage() {
  const { tag } = Route.useParams();
  const { page } = Route.useSearch();
  const { user } = Route.useRouteContext();
  const articles = useQuery<types.MultipleArticlesResponse>({
    queryKey: ["articles", "tag", tag, page],
    queryFn: () => apiClient.articles.all({ page, tag }),
  });

  if (articles.isPending) return <p>Загрузка...</p>;
  if (articles.error) return <p>Ошибка: {articles.error.message}</p>;

  return <main className="p-8">
    <h1>#{tag}</h1>
    {!articles.data.articles.length && <p>Записей пока нет</p>}
    {articles.data.articles.map((article) => <article key={article.slug}>
      <Link to="/articale/$slug" params={{ slug: article.slug }}><h3>{article.title}</h3></Link>
      <p>{article.description}</p>
      {user?.username === article.author.username && <Link to="/editor/$slug" params={{ slug: article.slug }}>Edit</Link>}
    </article>)}
    <section>{Array.from({ length: Math.ceil(articles.data.articlesCount / 20) }, (_value, index) => index + 1)
      .map(value => <Link to="." key={value} search={{ page: value }}>{value} </Link>)}</section>
  </main>;
}
