import fetcher from "./fetcher";
import type * as types from "@repo/contract";

export const pageSize = 20;

type ArticleList = {
  page: number;
  token: string | null;
  feed?: "following";
  tag?: string;
  author?: string;
  favorited?: string;
};

const articlePath = (slug: string) => `/articles/${encodeURIComponent(slug)}` as const;
const profilePath = (username: string) => `/profiles/${encodeURIComponent(username)}` as const;

export default {
  articles: {
    list: ({ page, token, feed, tag, author, favorited }: ArticleList) =>
      fetcher<types.MultipleArticlesResponse>({
        path: feed === "following" ? "/articles/feed" : "/articles",
        method: "get",
        token,
        searchParams: {
          limit: pageSize,
          offset: pageSize * (page - 1),
          ...(tag && { tag }),
          ...(author && { author }),
          ...(favorited && { favorited }),
        },
      }),
    one: (slug: string, token: string | null) =>
      fetcher<types.SingleArticleResponse>({ path: articlePath(slug), method: "get", token }),
    create: (article: types.NewArticle, token: string) =>
      fetcher<types.SingleArticleResponse>({
        path: "/articles",
        method: "post",
        token,
        body: { article },
      }),
    update: (slug: string, article: types.UpdateArticle, token: string) =>
      fetcher<types.SingleArticleResponse>({
        path: articlePath(slug),
        method: "put",
        token,
        body: { article },
      }),
    remove: (slug: string, token: string) =>
      fetcher({ path: articlePath(slug), method: "delete", token }),
    favorite: (slug: string, token: string, favorited: boolean) =>
      fetcher<types.SingleArticleResponse>({
        path: `${articlePath(slug)}/favorite`,
        method: favorited ? "delete" : "post",
        token,
      }),
  },
  profiles: {
    get: (username: string, token: string | null) =>
      fetcher<types.ProfileResponse>({ path: profilePath(username), method: "get", token }),
    follow: (username: string, token: string, following: boolean) =>
      fetcher<types.ProfileResponse>({
        path: `${profilePath(username)}/follow`,
        method: following ? "delete" : "post",
        token,
      }),
  },
  comments: {
    list: (slug: string, token: string | null) =>
      fetcher<types.MultipleCommentsResponse>({
        path: `${articlePath(slug)}/comments`,
        method: "get",
        token,
      }),
    create: (slug: string, comment: types.NewComment, token: string) =>
      fetcher<types.SingleCommentResponse>({
        path: `${articlePath(slug)}/comments`,
        method: "post",
        token,
        body: { comment },
      }),
    remove: (slug: string, id: number, token: string) =>
      fetcher({ path: `${articlePath(slug)}/comments/${id}`, method: "delete", token }),
  },
  tags: () => fetcher<types.TagsResponse>({ path: "/tags", method: "get" }),
};
