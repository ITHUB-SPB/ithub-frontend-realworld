import fetcher from "./fetcher";
import type { GetMeResultData } from "#/types";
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
    path: "/users",
    headers,
    body: JSON.stringify({
      user: {
        email,
        username,
        password,
      }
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
    email,
    password
}: types.LoginUser) => {
    try {
        const response = await fetcher<types.UserResponse>({
            path: "/users/login",
            method: "post",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
              user: {
                email,
                password
              }
            })
        });

        return response
    } catch (error: any) {
        throw new Error('Неверное имя пользователя или пароль');
    }
}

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