import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/")({
  // validateSearch: (search: Record<string, unknown>): types.UserSearch => ({
  //   username: (search?.username as string) || undefined,
  // }),
  component: Home,
});

function Home() {
  const { user } = Route.useRouteContext();
  // const q = Route.useSearch();

  const { data, error, isPending } = useQuery<types.MultipleArticlesResponse>({
    queryFn: apiClient.articles.all,
    queryKey: ['article', 'all'] // TODO: не забыть об изменяемых параметрах типа фильтров и пагинаций
  })

  // const [search, setSearch] = useState<string | null>(q.username ?? null)

  if (error) {
    return (
      <div className="p-8">
        <h1 className="text-4xl font-bold">FastAPI Integration</h1>
        <p>Ошибка: {error.message} </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <nav>
        <Link to="/">Home</Link>{" "}
        <Link to="/editor">New Article</Link>{" "}
        <Link to="/settings">Settings</Link>{" "}
        {user ? <Link to="/profile/$username" params={{ username: user.username }}>{user.username}</Link> : <Link to="/login">Sign in</Link>}
      </nav>

      <h1 className="text-4xl font-bold">FastAPI Integration</h1>

      {/* <input
        className="border"
        type="text"
        name="search"
        placeholder='Поиск...'
        value={search ?? ""}
        onChange={e => setSearch(e.target.value)}
      /> */}

      {isPending ? (
        <div className="p-8">
          <h1 className="text-4xl font-bold">FastAPI Integration</h1>
          <p>Загрузка...</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <td>ID</td>
              <td>Название</td>
            </tr>
          </thead>
          <tbody>
            {!data.articles?.length ? (
              <tr>
                <td colSpan={3}>Записей пока нет</td>
              </tr>
            ) : (
              data.articles.map(({ slug, title }) => (
                <tr>
                  <td>{slug}</td>
                  <td>{title}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
