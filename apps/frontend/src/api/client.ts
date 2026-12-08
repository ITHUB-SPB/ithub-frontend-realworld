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

const registerFn = async ({
  email, username, password,
}: types.NewUser) => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.UserResponse>({
    path: "/auth",
    headers,
    body: JSON.stringify({
      email,
      username,
      password,
    }),
    method: "post",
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

const getMeFn = async ({
  accessToken,
}: {
  accessToken: string | null;
}): Promise<GetMeResultData> => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  if (accessToken) {
    Object.assign(headers, { Authorization: `Bearer ${accessToken}` });
  }

  return fetcher<GetMeResultData>({
    path: "/auth/me",
    headers,
    method: "get",
  });
};

const loginFn = async ({
  username,
  password,
}: {
  username: string;
  password: string;
}): Promise<LoginResultData> => {
  const result = await fetcher<LoginResultData>({
    path: "/auth/login",
    method: "post",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      username,
      password,
    }),
  });

  if (!result.data.access_token) {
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