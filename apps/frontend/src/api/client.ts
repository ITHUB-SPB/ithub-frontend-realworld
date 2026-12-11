import fetcher from "./fetcher";
import * as types from "@repo/contract";


const allArticlesFn = async ({ page }: { page: number }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {} as const,
    method: "get",
    searchParams: { offset: 20 * (page - 1) }
  });
};

const feedFn = async ({ page, token }: { page: number, token: string }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles/feed",
    headers: {
      "Authorization": `Bearer ${token}`
    } as const,
    method: "get",
    searchParams: { offset: 20 * (page - 1) }
  });
};

const articleBySlugFn = async ({ slug }: { slug: string }) => {
  return fetcher<types.SingleArticleResponse>({
    path: `/articles/${slug}`,
    headers: {} as const,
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

const authHeaders = (
  accessToken: string | null,
): { Authorization?: `Bearer ${string}` } =>
  accessToken
    ? { Authorization: `Bearer ${accessToken}` as `Bearer ${string}` }
    : {};

const createArticleFn = async ({
  article,
  accessToken,
}: {
  article: types.NewArticle;
  accessToken: string;
}) => {
  return fetcher<types.SingleArticleResponse>({
    path: "/articles",
    method: "post",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ article }),
  });
};

const updateCurrentUserFn = async ({
  user,
  accessToken,
}: {
  user: types.UpdateUser;
  accessToken: string;
}) => {
  return fetcher<types.UserResponse>({
    path: "/user",
    method: "put",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ user }),
  });
};

const getProfileFn = async ({
  username,
  accessToken,
}: {
  username: string;
  accessToken: string | null;
}) => {
  return fetcher<types.ProfileResponse>({
    path: `/profiles/${username}` as `/${string}`,
    method: "get",
    headers: authHeaders(accessToken),
  });
};

export default {
  tags: {
    all: allTagsFn,
  },
  articles: {
    all: allArticlesFn,
    create: createArticleFn,
    one: articleBySlugFn,
    feed: feedFn,
  },
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
    update: updateCurrentUserFn,
  },
  profiles: {
    get: getProfileFn,
  },
};