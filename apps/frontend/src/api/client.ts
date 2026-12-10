import fetcher from "./fetcher";
import type { ArticlesAll, LoginResultData, GetMeResultData } from "#/types";

const allArticlesFn = async () => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {} as const,
    method: "get",
  });
};

const getMeFn = async ({
  accessToken,
}: {
  accessToken: string | null;
}): Promise<types.UserResponse> => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  if (accessToken) {
    Object.assign(headers, { Authorization: `Bearer ${accessToken}` });
  }

  return fetcher<types.UserResponse>({
    path: "/user",
    headers,
    method: "get",
  });
};

const loginFn = async ({
  email,
  password,
}: types.LoginUser): Promise<types.UserResponse> => {
  return fetcher<types.UserResponse>({
    path: "/users/login",
    method: "post",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user: { email, password }
    }),
  });
};

export default {
  articles: {
    all: allArticlesFn,
  },
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
  },
};