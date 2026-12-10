import fetcher from "./fetcher";
import * as types from "@repo/contract";

const allArticlesFn = async () => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {} as const,
    method: "get",
  });
};

const editorFn = async ({
  title,
  description,
  body,
  tagList,
  token,
}: types.NewArticle & { token: string }) => {
  return fetcher<types.NewArticleRequest>({
    path: "/articles",
    headers: {
      Authorization: `Bearer ${token}`,
    } as const,
    body: JSON.stringify({
      article: { title, description, body, tagList },
    }),
    method: "post",
  });
};

const registerFn = async ({ email, username, password }: types.NewUser) => {
  return fetcher<types.UserResponse>({
    path: "/users",
    headers: {} as const,
    body: JSON.stringify({
      user: { email, username, password },
    }),
    method: "post",
  });
};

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
      user: { email, password },
    }),
  });
};

const getProfileFn = async ({
  username,
  accessToken,
}: {
  username: string;
  accessToken: string | null;
}): Promise<types.ProfileResponse> => {
  return fetcher<types.ProfileResponse>({
    path: `/profile/${username}`,
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    method: "get",
  });
};

export default {
  articles: {
    all: allArticlesFn,
  },
  editor: editorFn,
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
  },
  profile: {
    profile: getProfileFn,
  },
};

