import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Markdown from "markdown-to-jsx";
import type { Article } from "@repo/contract";
import { Banner, Button, Tag, TagList, defaultAvatar } from "@repo/ui";
import apiClient from "#/api/client";
import { ApiError } from "#/api/fetcher";
import { canModerate } from "#/moderation";
import { ArticleComments } from "#/components/article-comments";
import { FollowButton } from "#/components/follow-button";
import { FormErrors } from "#/components/form-layout";
import { useFavorite } from "#/hooks/use-favorite";

export const Route = createFileRoute("/article/$slug")({ component: ArticleDetails });

function ArticleDetails() {
  const { slug } = Route.useParams();
  const { user, authState } = Route.useRouteContext();
  const token = user?.token ?? null;
  const article = useQuery({
    queryKey: ["article", token, slug],
    enabled: authState !== "loading",
    queryFn: () => apiClient.articles.one({ slug, token, role: user?.role }),
  });

  if (article.isPending)
    return (
      <p className="container page" role="status">
        Loading article...
      </p>
    );
  if (article.isError)
    return (
      <div className="container page">
        <FormErrors messages={[article.error.message]} />
      </div>
    );
  return <ArticlePage key={slug} article={article.data.article} />;
}

function ArticleMeta({ article, children }: { article: Article; children: React.ReactNode }) {
  const params = { username: article.author.username };

  return (
    <div className="article-meta">
      <Link to="/profile/$username" params={params}>
        <img src={article.author.image || defaultAvatar} alt={article.author.username} />
      </Link>
      <div className="info">
        <Link className="author" to="/profile/$username" params={params}>
          {article.author.username}
        </Link>
        <time className="date" dateTime={article.createdAt}>
          {new Date(article.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
        </time>
      </div>
      <div className="article-buttons">{children}</div>
    </div>
  );
}

function ArticlePage({ article }: { article: Article }) {
  const { user } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const favorite = useFavorite(article);
  const isDraft = article.isPublished === false;

  const approve = useMutation({
    mutationFn: (token: string) =>
      apiClient.moderation.approve(article.slug, article.updatedAt, token),
    onSuccess: async (result, token) => {
      queryClient.setQueryData(["article", token, article.slug], result);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["tags"] }),
      ]);
    },
    onError: (error, token) => {
      if (error instanceof ApiError && error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: ["article", token, article.slug] });
      }
    },
  });

  const remove = useMutation({
    mutationFn: (token: string) => apiClient.articles.delete(article.slug, token),
    onSuccess: async () => {
      await navigate({ to: "/" });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["tags"] }),
      ]);
      queryClient.removeQueries({ queryKey: ["article", user?.token, article.slug] });
    },
  });

  const controls =
    user?.username === article.author.username ? (
      <>
        <Link to="/editor/$slug" params={{ slug: article.slug }} className="action-link">
          <i className="ion-edit" aria-hidden="true" /> Edit Article
        </Link>
        <Button
          kind="danger"
          size="sm"
          disabled={remove.isPending}
          onClick={() => remove.mutate(user.token)}
          icon={<i className="ion-trash-a" aria-hidden="true" />}
        >
          Delete Article
        </Button>
      </>
    ) : !isDraft ? (
      <>
        <FollowButton profile={article.author} />
        <Button
          kind="primary"
          size="sm"
          filled={article.favorited}
          disabled={favorite.pending}
          aria-pressed={article.favorited}
          onClick={favorite.toggle}
          icon={<i className="ion-heart" aria-hidden="true" />}
        >
          {article.favorited ? "Unfavorite Article" : "Favorite Article"} ({article.favoritesCount})
        </Button>
      </>
    ) : null;

  return (
    <div className="article-page">
      <Banner heading={article.title} variant="article">
        <ArticleMeta article={article}>{controls}</ArticleMeta>
        {isDraft && (
          <div className="draft-notice">
            <span>Awaiting moderation</span>
            {user && canModerate(user.role) && (
              <Button
                kind="primary"
                size="sm"
                filled
                disabled={approve.isPending}
                onClick={() => approve.mutate(user.token)}
              >
                Approve Article
              </Button>
            )}
          </div>
        )}
        <FormErrors
          messages={[favorite.error?.message, remove.error?.message, approve.error?.message]}
        />
      </Banner>
      <div className="container page">
        <div className="row article-content">
          <div className="col-xs-12 col-md-12">
            <Markdown options={{ disableParsingRawHTML: true, forceBlock: true }}>
              {article.body}
            </Markdown>
            <TagList>
              {article.tagList.map((tag) => (
                <Tag
                  key={tag}
                  outline
                  label={tag}
                  href={isDraft ? undefined : "/tag/" + encodeURIComponent(tag)}
                />
              ))}
            </TagList>
          </div>
        </div>
        {!isDraft && (
          <>
            <div className="article-actions">
              <hr />
              <ArticleMeta article={article}>{controls}</ArticleMeta>
            </div>
            <div className="row article-comments">
              <div className="col-xs-12">
                <ArticleComments slug={article.slug} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
