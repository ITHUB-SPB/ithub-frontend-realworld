import type { ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import type { Article, User } from "@repo/contract";
import { ArticleCard, Banner, NavItem, Pagination, TagList, Button } from "@repo/ui";
import api, { PAGE_SIZE, type ArticleFilters } from "../api/client";
import { Errors } from "./forms";

export const pageSearch = z.object({
  page: z.number().int().positive().optional().catch(undefined),
});
export function pageHref(path: string, page: number, following = false) {
  const params = new URLSearchParams();
  if (following) params.set("feed", "following");
  if (page > 1) params.set("page", String(page));
  return path + (params.size ? "?" + params : "");
}
export function useFavorite(article: Article, user: User | null) {
  const cache = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: () => api.articles.favorite(article.slug, article.favorited, user!.token),
    onSuccess: (result) => {
      cache.setQueryData(["article", article.slug, user?.token], result);
      return cache.invalidateQueries({ queryKey: ["articles"] });
    },
  });
  return {
    ...mutation,
    toggle: () => (user ? mutation.mutate() : void navigate({ to: "/login" })),
  };
}
function Preview({ article, user }: { article: Article; user: User | null }) {
  const favorite = useFavorite(article, user);
  return (
    <>
      <ArticleCard
        {...article}
        tags={article.tagList ?? []}
        favoriteCount={article.favoritesCount}
        draft={article.isPublished === false}
        editable={user?.username === article.author.username}
        busy={favorite.isPending}
        handleFavorite={favorite.toggle}
      />
      <Errors error={favorite.error} />
    </>
  );
}
export function Articles({
  filters,
  page,
  user,
  href,
  empty,
}: {
  filters: ArticleFilters;
  page: number;
  user: User | null;
  href: (n: number) => string;
  empty?: ReactNode;
}) {
  const query = useQuery({
    queryKey: ["articles", filters, page, user?.token],
    queryFn: () => api.articles.list(filters, page, user?.token ?? null),
  });
  if (query.isPending) return <p role="status">Loading articles…</p>;
  if (query.error)
    return (
      <>
        <Errors error={query.error} />
        <Button kind="secondary" onClick={() => query.refetch()}>
          Retry
        </Button>
      </>
    );
  const articles = query.data?.articles ?? [];
  return (
    <>
      {articles.length ? (
        articles.map((article) => <Preview key={article.slug} article={article} user={user} />)
      ) : (
        <div className="empty-feed-message">{empty ?? "No articles here yet."}</div>
      )}
      <Pagination
        pages={Math.ceil((query.data?.articlesCount ?? 0) / PAGE_SIZE)}
        page={page}
        href={href}
      />
    </>
  );
}
export function FeedPage({
  user,
  page,
  tag,
  following = false,
}: {
  user: User | null;
  page: number;
  tag?: string;
  following?: boolean;
}) {
  const tags = useQuery({ queryKey: ["tags"], queryFn: api.tags });
  const path = tag ? "/tag/" + encodeURIComponent(tag) : "/";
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
                {user && <NavItem href="/?feed=following" label="Your Feed" isActive={following} />}
                <NavItem href="/" label="Global Feed" isActive={!following && !tag} />
                {tag && <NavItem href={path} label={"# " + tag} isActive />}
              </ul>
            </div>
            <Articles
              user={user}
              page={page}
              filters={{ following, tag }}
              href={(n) => pageHref(path, n, following)}
              empty={
                following ? (
                  <>
                    Your feed is empty. Follow an author or explore the <a href="/">Global Feed</a>.
                  </>
                ) : undefined
              }
            />
          </div>
          <aside className="col-md-3 col-xs-12">
            <div className="sidebar">
              <p>Popular Tags</p>
              <Errors error={tags.error} />
              <TagList linked tags={tags.data?.tags ?? []} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
