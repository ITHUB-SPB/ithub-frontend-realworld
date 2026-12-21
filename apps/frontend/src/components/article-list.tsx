import { Link } from "@tanstack/react-router";
import type { Article } from "@repo/contract";
import { ArticlePreview, Pagination, PageItem } from "@repo/ui";
import { ARTICLES_PER_PAGE } from "#/api/client";
import { useFavorite } from "#/hooks/use-favorite";
import { FormErrors } from "./form-layout";

function ArticleRow({ article, canEdit }: { article: Article; canEdit: boolean }) {
  const favorite = useFavorite(article);

  return (
    <div>
      <ArticlePreview
        renderLink={(props) => (
          <Link to="/article/$slug" params={{ slug: article.slug }} {...props} />
        )}
        title={article.title}
        description={article.description}
        createdAt={article.createdAt}
        tags={article.tagList}
        author={article.author}
        favorited={article.favorited}
        favoriteCount={article.favoritesCount}
        favoriteDisabled={favorite.pending}
        handleFavorite={article.isPublished === false ? undefined : favorite.toggle}
      />
      {canEdit && (
        <Link className="edit-preview" to="/editor/$slug" params={{ slug: article.slug }}>
          Edit Article
        </Link>
      )}
      <FormErrors messages={[favorite.error?.message]} />
    </div>
  );
}

export function ArticleList({ articles, username }: { articles: Article[]; username?: string }) {
  return articles.map((article) => (
    <ArticleRow
      key={article.slug}
      article={article}
      canEdit={username === article.author.username}
    />
  ));
}

export function ArticlePagination({
  count,
  page,
  href,
}: {
  count: number;
  page: number;
  href: (page: number) => string;
}) {
  const total = Math.ceil(count / ARTICLES_PER_PAGE);
  if (total <= 1) return null;

  return (
    <Pagination>
      {Array.from({ length: total }, (_, index) => {
        const number = index + 1;
        return (
          <PageItem key={number} href={href(number)} isActive={page === number}>
            {number}
          </PageItem>
        );
      })}
    </Pagination>
  );
}
