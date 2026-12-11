import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as z from 'zod';
import apiClient from "#/api/client";
import * as types from "@repo/contract";

const homeSearchSchema = z.object({
  feed: z.literal('folowing').optional(),
  page: z.number().positive().int().default(1)
})

export const Route = createFileRoute("/")({
  validateSearch: homeSearchSchema,
  beforeLoad: ({ context, search }) => {
    if (search.feed === "folowing" && !context.accessToken) {
      throw redirect({ to: '.', search: { page: 1} })
    }
  },
  component: Home,
});

function Home() {
  const { user } = Route.useRouteContext();
  const searchParams = Route.useSearch();

  const { data, error, isPending } = useQuery<types.MultipleArticlesResponse>({
    queryFn: () => searchParams.feed 
    ? apiClient.articles.feed({page: searchParams.page, token: user!.token}) 
    : apiClient.articles.all ({ page: searchParams.page }),
    queryKey: ['article', 
      searchParams.feed ? 'feed' 
      :'all', { page: searchParams.page }]
  })

  // TAGS DNT DELETE!
  const { data: tagsData, error: tagsError, isPending: tagsIsPending } = useQuery<types.TagsResponse>({
    queryFn: apiClient.tags.all,
    queryKey: ["tag", "all"],
  });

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

      <Link to="." search={{ page: 1, feed: undefined }}>GlobaL Feed</Link>
      {user ? <Link to="." search={{ page: 1, feed: "folowing" }}>Your Feed</Link> : null}


      <h2>Tags</h2>
      {tagsError ? (
        <p>Ошибка: {tagsError.message}</p>
      ) : tagsIsPending ? (
        <p>Загрузка...</p>
      ) : (
        <ul>
          {tagsData.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}

      {isPending ? (
        <div className="p-8">
          <h1 className="text-4xl font-bold">FastAPI Integration</h1>
          <p>Загрузка...</p>
        </div>
      ) : (
        <>
          {!data.articles?.length ? (
            <p>Записей пока нет</p>
          ) : (
            data.articles.map(({ slug, title, description }) => (
              <Link to="/article/$slug" params={{ slug }} key={slug}>
                <article>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              </Link>
            ))
          )}

          <section>
            {
              Array
                .from({ length: Math.ceil(data.articlesCount / 20) }, (_value, index) => index + 1)
                .map(value => <Link to="." key={value} search={{ page: value }}>{value}</Link>)
            }
          </section>
        </>
      )}
    </div>
  );
}