import fetcher from "./fetcher";

import type * as types from "@repo/contract";

const jsonHeaders = { "Content-Type": "application/json" } as const;
const authHeaders = (accessToken?: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` as const } : {};

const allArticlesFn = (
  searchParams?: { author?: string; favorited?: string; limit?: number; offset?: number },
  accessToken?: string | null,
) =>
  fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: authHeaders(accessToken),
    method: "get",
    searchParams,
  });

const createArticleFn = (accessToken: string, article: types.NewArticle) =>
  fetcher<types.SingleArticleResponse>({
    path: "/articles",
    headers: { ...authHeaders(accessToken), ...jsonHeaders },
    method: "post",
    body: JSON.stringify({ article } satisfies types.NewArticleRequest),
  });

//Регистрация
const registerFn = async ({ email, username, password }: types.NewUser) => {
  return fetcher<types.UserResponse>({
    path: "/users",
    headers: jsonHeaders,
    body: JSON.stringify({
      user: { email, username, password },
    }),
    method: "post",
  });
};

const getMeFn = async ({ accessToken }: { accessToken: string | null }) => {
  const { user } = await fetcher<types.UserResponse>({
    path: "/user",
    headers: authHeaders(accessToken),
    method: "get",
  });

  return user;
};

const updateMeFn = async (accessToken: string, input: types.UpdateUser) => {
  const { user } = await fetcher<types.UserResponse>({
    path: "/user",
    headers: { ...authHeaders(accessToken), ...jsonHeaders },
    method: "put",
    body: JSON.stringify({ user: input } satisfies types.UpdateUserRequest),
  });

  return user;
};

//Вход
const loginFn = async ({ email, password }: types.LoginUser) => {
  return fetcher<types.UserResponse>({
    path: "/users/login",
    headers: jsonHeaders,
    body: JSON.stringify({
      user: { email, password },
    }),
    method: "post",
  });
};

const getProfileFn = async (username: string, accessToken?: string | null) => {
  const { profile } = await fetcher<types.ProfileResponse>({
    path: `/profiles/${encodeURIComponent(username)}`,
    headers: authHeaders(accessToken),
    method: "get",
  });

  return profile;
};

const setFollowingFn = async (accessToken: string, username: string, following: boolean) => {
  const { profile } = await fetcher<types.ProfileResponse>({
    path: `/profiles/${encodeURIComponent(username)}/follow`,
    headers: authHeaders(accessToken),
    method: following ? "post" : "delete",
  });

  return profile;
};

export default {
  articles: {
    all: allArticlesFn,
    create: createArticleFn,
  },
  records: {
    create: null,
    delete: null,
  },
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
    updateMe: updateMeFn,
  },
  profiles: {
    get: getProfileFn,
    setFollowing: setFollowingFn,
  },
};
