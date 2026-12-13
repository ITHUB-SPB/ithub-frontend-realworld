import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/profile/$username/favorites")({ component: Favorites });

function Favorites() {
  const { username } = Route.useParams();
  const { accessToken, user } = Route.useRouteContext();
  const articles = useQuery<types.MultipleArticlesResponse>({
    queryKey: ["profile-favorites", username, accessToken],
    queryFn: () => apiClient.articles.byProfile(username, true, accessToken),
  });

  if (articles.isPending) return <p>Загрузка...</p>;
  if (articles.error) return <p>Ошибка: {articles.error.message}</p>;
  return <main className="container page"><h1>Favorited Articles</h1>
    {!articles.data.articles.length && 
    <p>Статей пока нет</p>}
    {articles.data.articles.map((article) => <article key={article.slug}>
      <Link to="/articale/$slug" params={{ slug: article.slug }}><h2>{article.title}</h2></Link>
      <p>{article.description}</p>
      {user?.username === article.author.username && <Link to="/editor/$slug" params={{ slug: article.slug }}>Edit</Link>}
    </article>)}
  </main>;
}
