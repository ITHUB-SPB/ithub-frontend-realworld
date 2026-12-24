import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Markdown from "react-markdown";
import type { Article, User } from "@repo/contract";
import { ArticleMeta, Banner, Button, TagList } from "@repo/ui";
import api from "../api/client";
import { canModerate } from "../auth";
import { Errors } from "../components/forms";
import { useFavorite } from "../components/feed";
import { Follow } from "../components/profile";
import { Comments } from "../components/comments";

export const Route = createFileRoute("/article/$slug")({ component: ArticlePage });
function ArticlePage() {
  const { slug } = Route.useParams(),
    { user } = Route.useRouteContext();
  const query = useQuery({
    queryKey: ["article", slug, user?.token],
    queryFn: () => api.articles.one(slug, user?.token ?? null),
  });
  const article = query.data?.article;
  return (
    <div className="article-page">
      {query.isPending ? (
        <p className="container">Loading article…</p>
      ) : (
        <Errors error={query.error} />
      )}
      {article &&
      !article.author.isBanned &&
      !article.author.is_banned &&
      (article.isPublished !== false || article.author.username === user?.username) ? (
        <ArticleDetail key={slug} article={article} user={user} />
      ) : article ? (
        <p className="container">Article unavailable.</p>
      ) : null}
    </div>
  );
}
function ArticleDetail({ article, user }: { article: Article; user: User | null }) {
  const navigate = Route.useNavigate(),
    cache = useQueryClient();
  const own = article.author.username === user?.username;
  const favorite = useFavorite(article, user);
  const remove = useMutation({
    mutationFn: () => api.articles.delete(article.slug, user!.token),
    onSuccess: async () => {
      await Promise.all(
        ["articles", "tags", "drafts"].map((key) => cache.invalidateQueries({ queryKey: [key] })),
      );
      return navigate({ to: "/" });
    },
  });
  const actions = (
    <ArticleMeta author={article.author} createdAt={article.createdAt}>
      {own ? (
        <>
          <Link
            className="btn btn-sm btn-outline-secondary"
            to="/editor/$slug"
            params={{ slug: article.slug }}
          >
            Edit Article
          </Link>
          <Button
            size="sm"
            kind="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            Delete Article
          </Button>
        </>
      ) : (
        <>
          <Follow profile={article.author} user={user} />
          <Button
            kind="primary"
            size="sm"
            filled={article.favorited}
            disabled={favorite.isPending}
            onClick={favorite.toggle}
          >
            {article.favorited ? "Unfavorite" : "Favorite"} Article ({article.favoritesCount})
          </Button>
        </>
      )}
      {canModerate(user) && (
        <Link to="/moderation" search={{ slug: article.slug }}>
          Review article
        </Link>
      )}
    </ArticleMeta>
  );
  return (
    <>
      <Banner heading={article.title}>{actions}</Banner>
      <div className="container page">
        {article.isPublished === false && <p role="status">Draft · Awaiting moderation</p>}
        <Errors error={remove.error ?? favorite.error} />
        <div className="article-content">
          <Markdown>{article.body}</Markdown>
        </div>
        <div className="article-extras">
          <TagList tags={article.tagList ?? []} linked />
          <hr />
          <div className="article-actions">{actions}</div>
          <Comments slug={article.slug} user={user} />
        </div>
      </div>
    </>
  );
}
