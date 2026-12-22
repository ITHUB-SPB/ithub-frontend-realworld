import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Banner, Pagination, tagClassName } from "@repo/ui";
import apiClient, { pageSize } from "#/api/client";
import { ArticleList } from "./article-list";
import { Errors } from "./errors";
import { z } from "zod";

export const pageSearch = z.object({
  page: z.number().int().positive().catch(1).default(1),
});

export function Feed({
  page,
  feed,
  tag,
  accessToken,
  username,
}: {
  page: number;
  feed?: "following";
  tag?: string;
  accessToken: string | null;
  username?: string;
}) {
  const options = { page, feed, tag, token: accessToken };
  const articles = useQuery({
    queryKey: ["articles", options],
    queryFn: () => apiClient.articles.list(options),
  });
  const tags = useQuery({ queryKey: ["tags"], queryFn: apiClient.tags });

  return (
    <div className="home-page">
      <Banner heading="conduit">
        <p>A place to share your knowledge.</p>
      </Banner>
      <div className="container page">
        <div className="row">
          <div className="col-md-9 col-xs-12">
            <div className="feed-toggle">
              <ul className="nav nav-pills outline-active">
                {accessToken && (
                  <li className="nav-item">
                    <Link
                      className={feed ? "nav-link active" : "nav-link"}
                      to="/"
                      search={{ feed: "following" }}
                    >
                      Your Feed
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <Link className={!feed && !tag ? "nav-link active" : "nav-link"} to="/">
                    Global Feed
                  </Link>
                </li>
                {tag && (
                  <li className="nav-item">
                    <Link className="nav-link active" to="/tag/$tag" params={{ tag }}>
                      #{tag}
                    </Link>
                  </li>
                )}
              </ul>
            </div>
            <ArticleList query={articles} token={accessToken} username={username} />
            <Pagination
              count={Math.ceil((articles.data?.articlesCount ?? 0) / pageSize)}
              page={page}
              renderPage={(number, className) =>
                tag ? (
                  <Link
                    to="/tag/$tag"
                    params={{ tag }}
                    search={{ page: number }}
                    className={className}
                  >
                    {number}
                  </Link>
                ) : (
                  <Link to="/" search={{ page: number, feed }} className={className}>
                    {number}
                  </Link>
                )
              }
            />
          </div>
          <div className="col-md-3 col-xs-12">
            <aside className="sidebar">
              <p>Popular Tags</p>
              {tags.isPending && <p>Loading tags...</p>}
              <Errors messages={[tags.error?.message]} />
              <div className="tag-list">
                {tags.data?.tags.map((name) => (
                  <Link key={name} to="/tag/$tag" params={{ tag: name }} className={tagClassName}>
                    {name}
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
