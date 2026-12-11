import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import apiClient from "#/api/client";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data, error, isPending } = useQuery({
    queryKey: ["articles"],
    queryFn: () => apiClient.articles.all(),
  });

  return (
    <main className="route-page">
      <h1>FastAPI Integration</h1>
      {error && <p role="alert">Ошибка: {error.message}</p>}
      {isPending && <p role="status">Загрузка...</p>}
      {data && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Название</th>
              <th>Автор</th>
            </tr>
          </thead>
          <tbody>
            {data.articles.length ? (
              data.articles.map(({ slug, title, author }) => (
                <tr key={slug}>
                  <td>{slug}</td>
                  <td>{title}</td>
                  <td>
                    <Link to="/profile/$username" params={{ username: author.username }}>
                      {author.username}
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3}>Записей пока нет</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}
