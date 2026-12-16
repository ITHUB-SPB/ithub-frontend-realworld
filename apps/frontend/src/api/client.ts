import fetcher from "./fetcher";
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

const favoritedArticlesFn = async ({ username }: { username: string }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {
      "Content-Type": "application/json",
    },
    method: "get",
    searchParams: {
      favorited: username,
    },
  });
};

const singleArticleFn = async ({ slug }: { slug: string }) => {
  const result = await fetcher<types.SingleArticleResponse>({
    path: `/articles/${slug}`,
    headers: {
      "Content-Type": "application/json",
    },
    method: "get",
  });

  if (!result.article) {
    throw new Error("Not found");
  }

  return result;
};

const articleByTagFn = async ({ tag, page }: { tag: string; page: number }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {
      "Content-Type": "application/json",
    },
    method: "get",
    searchParams: { tag, limit: 5, offset: 5 * (page - 1) },
  });
};

type CreateArticleParams = types.NewArticle & {
  accessToken: string;
};

const createArticleFn = async ({
  title,
  description,
  body,
  tagList,
  accessToken,
}: CreateArticleParams) => {
  const result = await fetcher<types.SingleArticleResponse>({
    path: "/articles",
    method: "post",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ article: { title, description, body, tagList } }),
  });

  return result;
};

type UpdateArticleParams = types.UpdateArticle & {
  accessToken: string;
  slug: string;
};

const updateArticleFn = async ({
  title,
  description,
  body,
  accessToken,
  slug,
}: UpdateArticleParams) => {
  const result = await fetcher<types.SingleArticleResponse>({
    path: `/articles/${slug}`,
    method: "put",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ article: { title, description, body } }),
  });

  return result;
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

const getUserProfileFn = async ({ username }: { username: string }) => {
  const result = await fetcher<types.ProfileResponse>({
    path: `/profiles/${username}`,
    headers: {
      "Content-Type": "application/json",
    },
    method: "get",
  });

  if (!result.profile) {
    throw new Error("No profile received");
  }

  return result;
};

const getMyProfileFn = async ({ accessToken }: { accessToken: string }) => {
  const result = await fetcher<types.UserResponse>({
    path: "/user",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    method: "get",
  });

  if (!result.user) {
    throw new Error("No user received");
  }

  return result;
};

const profileUpdateFn = async ({ username, email, bio, image, token }: types.User) => {
  const result = await fetcher<types.UserResponse>({
    path: "/user",
    method: "put",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      user: { username, email, bio, image },
    }),
  });

  if (!result.user) {
    throw new Error("Not found");
  }

  return result;
};

export default {
  tags: {
    all: allTagsFn,
  },
  articles: {
    all: allArticlesFn,
    favorited: favoritedArticlesFn,
    byTag: articleByTagFn,
    create: createArticleFn,
    update: updateArticleFn,
    delete: null,
    single: singleArticleFn,
  },
  auth: {
    update: (user: types.UpdateUser, token: string) =>
      fetcher<types.UserResponse>({
        path: "/user",
        method: "put",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ user }),
      }),
    login: loginFn,
    register: registerFn,
    me: getMeFn,
  },
  profile: {
    user: getUserProfileFn,
    me: getMyProfileFn,
    update: profileUpdateFn,
  },
};
