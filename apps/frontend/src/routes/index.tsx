import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as z from "zod";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

const homeSearchSchema = z.object({
  feed: z.literal("following").optional(),
  page: z.number().positive().int().default(1),
});

export const Route = createFileRoute("/")({
  validateSearch: homeSearchSchema,
  beforeLoad: ({ context, search }) => {
    if (search.feed === "following" && !context.accessToken) {
      throw redirect({ to: "/", search: { page: 1 } });
    }
  },
  component: Home,
});

function Home() {
  const { accessToken } = Route.useRouteContext();
  const searchParams = Route.useSearch();
  const following = searchParams.feed === "following";

  const { data, error, isPending } = useQuery<types.MultipleArticlesResponse>({
    queryFn: () =>
      following && accessToken
        ? apiClient.articles.feed({ page: searchParams.page, token: accessToken })
        : apiClient.articles.all({ page: searchParams.page }),
    queryKey: ["article", following ? "feed" : "all", { page: searchParams.page }],
  });

  return (
    <main className="container page home-page">
      <div className="banner">
        <h1>Realworld</h1>
      </div>
      <div className="feed-toggle" role="navigation" aria-label="Article feeds">
        <Link to="." search={{ page: 1 }} className={following ? "nav-link" : "nav-link active"}>
          Global Feed
        </Link>
        {accessToken && (
          <Link
            to="."
            search={{ page: 1, feed: "following" }}
            className={following ? "nav-link active" : "nav-link"}
          >
            Your Feed
          </Link>
        )}
      </div>

      {isPending && (
        <p className="status-message" role="status">
          Loading articles…
        </p>
      )}
      {error && (
        <ul className="error-messages" role="alert">
          <li>{error.message}</li>
        </ul>
      )}
      {data && (
        <>
          {!data.articles.length ? (
            <div className="empty-feed-message">No articles here yet.</div>
          ) : (
            data.articles.map(({ slug, title, description, author, createdAt }) => (
              <div className="article-preview" key={slug}>
                <div className="article-meta">
                  <img src={author.image || "/default-avatar.svg"} alt="" />
                  <Link
                    className="author"
                    to="/profile/$username"
                    params={{ username: author.username }}
                  >
                    {author.username}
                  </Link>
                  {createdAt && (
                    <time dateTime={createdAt}>
                      {new Date(createdAt).toLocaleDateString("en", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </time>
                  )}
                </div>
                <Link className="preview-link" to="/article/$slug" params={{ slug }}>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </Link>
              </div>
            ))
          )}

          {data.articlesCount > 20 && (
            <nav className="pagination" aria-label="Pagination">
              <ul>
                {Array.from(
                  { length: Math.ceil(data.articlesCount / 20) },
                  (_, index) => index + 1,
                ).map((page) => (
                  <li
                    className={page === searchParams.page ? "page-item active" : "page-item"}
                    key={page}
                  >
                    <Link className="page-link" to="." search={{ ...searchParams, page }}>
                      {page}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </>
      )}
    </main>
  );
}
