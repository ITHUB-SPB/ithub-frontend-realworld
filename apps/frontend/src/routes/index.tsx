import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as z from "zod";
import apiClient from "#/api/client";
import * as types from "@repo/contract";


const homeSearchSchema = z.object({
  feed: z.literal('following').optional(),
  page: z.number().positive().int().default(1),
});

export const Route = createFileRoute("/")({
  validateSearch: homeSearchSchema,
  component: Home,
});

function Home() {
  const { user } = Route.useRouteContext();
  const searchParams = Route.useSearch();

  const { data, error, isPending } = useQuery<types.MultipleArticlesResponse>({
    queryFn:() => apiClient.articles.all({ page:searchParams.page }),
    queryKey: ['article', 'all', { page: searchParams.page }] 
  })

  const tags = useQuery<types.TagsResponse>({
    queryKey: ["tags"],
    queryFn: () => apiClient.tags.all(),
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
        <>

            {!data.articles?.length ? (
              <p>Записей пока нет</p>
            ) : (
              data.articles.map(({ slug, title, description, tagList, author }) => (
                <article key={slug}>
                <Link to="/articale/$slug" params={{ slug }}>
                  <article>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                </Link>
                {user?.username === author.username && <Link to="/editor/$slug" params={{ slug }}>Edit</Link>}
                <div>{tagList.map((tag) => <Link to="/tag/$tag" params={{ tag }} key={tag}>#{tag} </Link>)}</div>
                </article>
              ))
            )}

        <section>
           {
            Array
            .from({ length: Math.ceil(data.articlesCount / 20) }, (_value, index) => index + 1)
            .map(value => <Link to= "." key={value} search={{ page: value }}> {value} </Link>)
           }
           

        </section>
       <section>
        <h2>Tags</h2>
        {tags.data?.tags.map((tag) => <Link to="/tag/$tag" params={{ tag }} key={tag}>#{tag} </Link>)}
       </section>
       </>
      )}
    </div>
  );
}
