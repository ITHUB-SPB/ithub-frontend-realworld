import fetcher from "./fetcher";
import type { LoginResultData, GetMeResultData } from "#/types";
import * as types from "@repo/contract";

const allTagsFn = async () => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.TagsResponse>({
    path: "/tags",
    headers,
    method: "get",
  });
};

const allArticlesFn = async () => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers,
    method: "get",
  });
};

const getMeFn = async ({ accessToken }: { accessToken: string }): Promise<types.UserResponse> => {
  return fetcher<types.UserResponse>({
    path: "/user",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    method: "get",
  });
};

const registerFn = async ({ email, username, password }: types.NewUser) => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.UserResponse>({
    path: "/users",
    headers,
    body: JSON.stringify({ user: { email, username, password } }),
    method: "post",
  });
};

const loginFn = async ({ email, password }: types.LoginUser) => {
  const result = await fetcher<types.UserResponse>({
    path: "/users/login",
    method: "post",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ user: { email, password } }),
  });

  if (!result.user.token) {
    throw new Error("No access token provided");
  }

  return result;
};

export default {
  tags: {
    all: allTagsFn,
  },
  articles: {
    all: allArticlesFn,
  },
  records: {
    create: null,
    delete: null,
  },
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
  },
};
