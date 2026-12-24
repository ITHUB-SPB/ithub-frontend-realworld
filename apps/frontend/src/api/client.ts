import type * as C from "@repo/contract";
import request from "./fetcher";

export const PAGE_SIZE = 10;
const articlePath = (slug: string) => "/articles/" + encodeURIComponent(slug);
const profilePath = (username: string) => "/profiles/" + encodeURIComponent(username);
export type ArticleFilters = {
  tag?: string;
  author?: string;
  favorited?: string;
  following?: boolean;
};
const api = {
  auth: {
    login: (user: C.LoginUser) =>
      request<C.UserResponse>("/users/login", { method: "POST", body: { user } }),
    register: (user: C.NewUser) =>
      request<C.UserResponse>("/users", { method: "POST", body: { user } }),
    me: (token: string) => request<C.UserResponse>("/user", { token }),
    update: (user: C.UpdateUser, token: string) =>
      request<C.UserResponse>("/user", { method: "PUT", token, body: { user } }),
  },
  profiles: {
    get: (name: string, token: string | null) =>
      request<C.ProfileResponse>(profilePath(name), { token }),
    follow: (name: string, following: boolean, token: string) =>
      request<C.ProfileResponse>(profilePath(name) + "/follow", {
        method: following ? "DELETE" : "POST",
        token,
      }),
  },
  articles: {
    list: ({ following, ...filters }: ArticleFilters, page: number, token: string | null) =>
      request<C.MultipleArticlesResponse>(following ? "/articles/feed" : "/articles", {
        token,
        params: { ...filters, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE },
      }),
    one: (slug: string, token: string | null) =>
      request<C.SingleArticleResponse>(articlePath(slug), { token }),
    create: (article: C.NewArticle, token: string) =>
      request<C.SingleArticleResponse>("/articles", { method: "POST", token, body: { article } }),
    update: (slug: string, article: C.UpdateArticle, token: string) =>
      request<C.SingleArticleResponse>(articlePath(slug), {
        method: "PUT",
        token,
        body: { article },
      }),
    delete: (slug: string, token: string) =>
      request(articlePath(slug), { method: "DELETE", token }),
    favorite: (slug: string, favorited: boolean, token: string) =>
      request<C.SingleArticleResponse>(articlePath(slug) + "/favorite", {
        method: favorited ? "DELETE" : "POST",
        token,
      }),
  },
  tags: () => request<C.TagsResponse>("/tags"),
  comments: {
    list: (slug: string, token: string | null) =>
      request<C.MultipleCommentsResponse>(articlePath(slug) + "/comments", { token }),
    create: (slug: string, body: string, token: string) =>
      request<C.SingleCommentResponse>(articlePath(slug) + "/comments", {
        method: "POST",
        token,
        body: { comment: { body } },
      }),
    delete: (slug: string, id: number, token: string) =>
      request(articlePath(slug) + "/comments/" + encodeURIComponent(id), {
        method: "DELETE",
        token,
      }),
  },
  moderation: {
    drafts: (page: number, token: string) =>
      request<C.MultipleArticlesResponse>("/articles/moderation/drafts", {
        token,
        params: { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE },
      }),
    review: (slug: string, token: string) =>
      request<C.SingleArticleResponse>(articlePath(slug) + "/moderation", { token }),
    publish: (slug: string, isPublished: boolean, token: string) =>
      request<C.SingleArticleResponse>(articlePath(slug) + "/moderation", {
        method: "PATCH",
        token,
        body: { article: { isPublished } },
      }),
    ban: (email: string, ban: boolean, token: string) =>
      request("/users/" + encodeURIComponent(email) + (ban ? "/ban" : "/unban"), {
        method: "PATCH",
        token,
      }),
  },
};
export default api;
