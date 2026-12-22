import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Markdown from "react-markdown";
import type { Article } from "@repo/contract";
import { ArticleMeta, Banner, Button, TagList } from "@repo/ui";
import apiClient from "#/api/client";
import { useFavorite } from "#/components/article-list";
import { Comments } from "#/components/comments";
import { Errors } from "#/components/errors";
import { FollowButton } from "#/components/follow-button";

export const Route = createFileRoute("/article/$slug")({ component: ArticleDetails });

function ArticleDetails() {
  const { slug } = Route.useParams();
  const { user, accessToken } = Route.useRouteContext();
  const query = useQuery({
    queryKey: ["article", slug, accessToken],
    queryFn: () => apiClient.articles.one(slug, accessToken),
  });

  if (query.isPending) return <p className="container page">Loading article...</p>;
  if (query.isError)
    return (
      <div className="container page">
        <Errors messages={[query.error.message]} />
      </div>
    );

  const { article } = query.data;
  return (
    <div className="article-page">
      <Banner heading={article.title}>
        <ArticleActions article={article} />
      </Banner>
      <div className="container page">
        <div className="row article-content">
          <div className="col-md-12">
            <Markdown>{article.body}</Markdown>
            <TagList tags={article.tagList} />
          </div>
        </div>
        <hr />
        <div className="row">
          <div className="col-xs-12 col-md-8 offset-md-2">
            <Comments key={slug} slug={slug} token={accessToken} user={user} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ArticleActions({ article }: { article: Article }) {
  const { user, accessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const favorite = useFavorite(article, accessToken);
  const remove = useMutation({
    mutationFn: (token: string) => apiClient.articles.remove(article.slug, token),
    onSuccess: async () => {
      await navigate({ to: "/" });
      queryClient.removeQueries({ queryKey: ["article", article.slug] });
      queryClient.removeQueries({ queryKey: ["comments", article.slug] });
      await queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });

  return (
    <>
      <ArticleMeta author={article.author} date={article.createdAt}>
        {accessToken && user?.username === article.author.username ? (
          <>
            <Link to="/editor/$slug" params={{ slug: article.slug }} className="edit-article">
              <i className="ion-edit" /> Edit Article
            </Link>
            <Button
              kind="danger"
              size="sm"
              disabled={remove.isPending}
              onClick={() => remove.mutate(accessToken)}
            >
              <i className="ion-trash-a" /> Delete Article
            </Button>
          </>
        ) : (
          <>
            <FollowButton profile={article.author} token={accessToken} />
            <Button
              kind="primary"
              size="sm"
              filled={article.favorited}
              disabled={favorite.isPending}
              onClick={favorite.toggle}
            >
              <i className="ion-heart" /> {article.favorited ? "Unfavorite" : "Favorite"} Article{" "}
              <span className="counter">({article.favoritesCount})</span>
            </Button>
          </>
        )}
      </ArticleMeta>
      <Errors messages={[remove.error?.message, favorite.error?.message]} />
    </>
  );
}
