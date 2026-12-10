import fetcher from "./fetcher";
import * as types from "@repo/contract";


const allArticlesFn = async () => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {},
    method: "get",
  });
};


const registerFn = async ({
  email, username, password,
}: types.NewUser) => {
  return fetcher<types.UserResponse>({
    path: "/users",
    headers: {} as const,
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


const allTagsFn = async () => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.TagsResponse>({
    path: "/tags",
    headers,
    method: "get",
  });
}

const getMeFn = async ({
  accessToken,
}: {
  accessToken: string | null;
}): Promise<types.UserResponse> => {
  return fetcher<types.UserResponse>({
    path: "/user",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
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
    headers: {} as const,
    body: JSON.stringify({
      user: { email, password },
    }),
  });
};

export default {
  tags: {
    all: allTagsFn,
  },
  articles: {
    all: allArticlesFn,
  },
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
  },
};