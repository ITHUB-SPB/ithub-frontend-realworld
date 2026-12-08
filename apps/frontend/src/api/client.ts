import fetcher from "./fetcher";
import type { ArticlesAll } from "#/types";

import type * as types from "@repo/contract";

const allArticlesFn = async () => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<ArticlesAll>({
    path: "/articles",
    headers,
    method: "get",
  });
};

//Регистрация
const registerFn = async ({ email, username, password }: types.NewUser) => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.UserResponse>({
    path: "/users",
    headers,
    body: JSON.stringify({
      user: { email, username, password },
    }),
    method: "post",
  });
};

const getMeFn = async ({ accessToken }: { accessToken: string | null }) => {
  const { user } = await fetcher<types.UserResponse>({
    path: "/user",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    method: "get",
  });

  return user;
};

//Вход

const loginFn = async ({ email, password }: types.LoginUser) => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  const result = await fetcher<types.UserResponse>({
    path: "/users/login",
    headers,
    body: JSON.stringify({
      user: { email, password },
    }),
    method: "post",
  });

  return result;
};



export default {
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
