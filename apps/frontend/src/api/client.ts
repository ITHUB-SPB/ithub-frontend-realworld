import type * as types from "@repo/contract";
import { canModerate } from "#/moderation";
import fetcher, { ApiError } from "./fetcher";

export const ARTICLES_PER_PAGE = 10;

function articlePath(slug: string) {
  return "/articles/" + encodeURIComponent(slug);
}

function articleParams(page: number) {
  return { limit: ARTICLES_PER_PAGE, offset: ARTICLES_PER_PAGE * (page - 1) };
}

async function getArticle({
  slug,
  token,
  role,
}: {
  slug: string;
  token?: string | null;
  role?: types.UserRole;
}) {
  const path = articlePath(slug);
  try {
    return await fetcher<types.SingleArticleResponse>({ path, token });
  } catch (error) {
    if (!token || !(error instanceof ApiError) || error.status !== 404) throw error;
    const result = await fetcher<types.SingleArticleResponse>({
      path: path + (canModerate(role) ? "/moderation" : "/draft"),
      token,
    });
    if (result.article.isPublished !== false) throw error;
    return result;
  }
}

export default {
  articles: {
    all: ({ page, token, tag }: { page: number; token: string | null; tag?: string }) =>
      fetcher<types.MultipleArticlesResponse>({
        path: "/articles",
        token,
        searchParams: { ...articleParams(page), ...(tag ? { tag } : {}) },
      }),
    feed: ({ page, token }: { page: number; token: string }) =>
      fetcher<types.MultipleArticlesResponse>({
        path: "/articles/feed",
        token,
        searchParams: articleParams(page),
      }),
    one: getArticle,
    drafts: (page: number, token: string) =>
      fetcher<types.MultipleArticlesResponse>({
        path: "/user/drafts",
        token,
        searchParams: articleParams(page),
      }),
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
    delete: (slug: string, token: string) =>
      fetcher({ path: articlePath(slug), method: "delete", token }),
    favorite: (slug: string, token: string, favorited: boolean) =>
      fetcher<types.SingleArticleResponse>({
        path: articlePath(slug) + "/favorite",
        method: favorited ? "delete" : "post",
        token,
      }),
    byProfile: (username: string, favorite: boolean, token: string | null, page = 1) =>
      fetcher<types.MultipleArticlesResponse>({
        path: "/articles",
        token,
        searchParams: {
          ...articleParams(page),
          ...(favorite ? { favorited: username } : { author: username }),
        },
      }),
  },
  moderation: {
    users: (token: string) => fetcher<types.ModerationUsersResponse>({ path: "/users", token }),
    setBan: (email: string, isBanned: boolean, token: string) =>
      fetcher<types.BanResponse>({
        path: "/users/" + encodeURIComponent(email) + (isBanned ? "/ban" : "/unban"),
        method: "patch",
        token,
      }),
    drafts: (page: number, token: string) =>
      fetcher<types.MultipleArticlesResponse>({
        path: "/articles/moderation/drafts",
        token,
        searchParams: articleParams(page),
      }),
    approve: (slug: string, updatedAt: string, token: string) =>
      fetcher<types.SingleArticleResponse>({
        path: articlePath(slug) + "/moderation",
        method: "patch",
        token,
        body: { article: { isPublished: true, updatedAt } },
      }),
  },
  tags: {
    all: () => fetcher<types.TagsResponse>({ path: "/tags" }),
  },
  comments: {
    all: (slug: string, token: string | null) =>
      fetcher<types.MultipleCommentsResponse>({ path: articlePath(slug) + "/comments", token }),
    create: (slug: string, body: string, token: string) =>
      fetcher<types.SingleCommentResponse>({
        path: articlePath(slug) + "/comments",
        method: "post",
        token,
        body: { comment: { body } },
      }),
    delete: (slug: string, id: number, token: string) =>
      fetcher({ path: articlePath(slug) + "/comments/" + id, method: "delete", token }),
  },
  profiles: {
    get: (username: string, token: string | null) =>
      fetcher<types.ProfileResponse>({ path: "/profiles/" + encodeURIComponent(username), token }),
    follow: (username: string, token: string, following: boolean) =>
      fetcher<types.ProfileResponse>({
        path: "/profiles/" + encodeURIComponent(username) + "/follow",
        method: following ? "delete" : "post",
        token,
      }),
  },
  auth: {
    update: (user: types.UpdateUser, token: string) =>
      fetcher<types.UserResponse>({ path: "/user", method: "put", token, body: { user } }),
    login: (user: types.LoginUser) =>
      fetcher<types.UserResponse>({ path: "/users/login", method: "post", body: { user } }),
    register: (user: types.NewUser) =>
      fetcher<types.UserResponse>({ path: "/users", method: "post", body: { user } }),
    me: ({ accessToken }: { accessToken: string | null }) =>
      fetcher<types.UserResponse>({ path: "/user", token: accessToken }),
  },
};
