import fetcher from "./fetcher";
import * as types from '@repo/contract'

const allArticlesFn = async ({ page, tag }: { page: number; tag?: string }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {} as const,
    method: "get",
    searchParams: {offset: 20 * ( page - 1 ), ...(tag ? { tag } : {})},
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
  email, username, password
}: types.NewUser) => {
  return fetcher<types.UserResponse>({
    path: "/users",
    headers: {} as const,
    body: JSON.stringify({
      user: { email, username, password }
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
      user: { email, password }
    }),
  });
};

export default {
  articles: {
    all: allArticlesFn,
    one: articleBySlugFn,
    create: (article: types.NewArticle, token: string) => fetcher<types.SingleArticleResponse>({
      path: "/articles", 
      method: "post", 
      headers: { Authorization: `Bearer ${token}` }, 
      body: JSON.stringify({ article }),
    }),
    update: (slug: string, article: types.UpdateArticle, token: string) => fetcher<types.SingleArticleResponse>({
      path: `/articles/${slug}`,
      method: "put",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ article }),
    }),
    favorite: (slug: string, favorited: boolean, token: string) => fetcher<types.SingleArticleResponse>({
      path: `/articles/${slug}/favorite`,
      method: favorited ? "delete" : "post",
      headers: { Authorization: `Bearer ${token}` },
    }),
    byProfile: (username: string, favorite: boolean, token: string | null) => fetcher<types.MultipleArticlesResponse>({
      path: "/articles", 
      method: "get", 
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      searchParams: favorite ? { favorited: username } : { author: username },
    }),
  },
  tags: {
    all: () => fetcher<types.TagsResponse>({ path: "/tags", method: "get", headers: {} as const }),
  },
  profiles: {
    get: (username: string, token: string | null) => fetcher<types.ProfileResponse>({
      path: `/profiles/${encodeURIComponent(username)}`, 
      method: "get", 
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),
    follow: (username: string, token: string, following: boolean) => fetcher<types.ProfileResponse>({
      path: `/profiles/${encodeURIComponent(username)}/follow`, 
      method: following ? "delete" : "post", 
      headers: { Authorization: `Bearer ${token}` },
    }),
  },
  auth: {
    update: (user: types.UpdateUser, token: string) => fetcher<types.UserResponse>({
      path: "/user", 
      method: "put",
      headers: { Authorization: `Bearer ${token}` }, 
      body: JSON.stringify({ user }),
    }),
    login: loginFn,
    register: registerFn,
    me: getMeFn,
  },
};
