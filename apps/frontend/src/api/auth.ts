import { createServerFn } from "@tanstack/react-start";
import { LoginUser, NewUser, UpdateUser, User } from "@repo/contract";
import { z } from "zod";
import fetcher, { ApiError } from "./fetcher";

const tokenSchema = z.string().min(1);

async function requestUser(options: Parameters<typeof fetcher>[0]) {
  const { user } = await fetcher<{ user: unknown }>({ ...options, baseUrl: process.env.API_URL });
  return { user: User.strip().parse(user) };
}

export const login = createServerFn({ method: "POST" })
  .validator(LoginUser.strip())
  .handler(({ data }) =>
    requestUser({
      path: "/users/login",
      method: "post",
      body: { user: data },
    }),
  );

export const registerUser = createServerFn({ method: "POST" })
  .validator(NewUser.strip())
  .handler(({ data }) =>
    requestUser({
      path: "/users",
      method: "post",
      body: { user: data },
    }),
  );

export const getCurrentUser = createServerFn({ method: "POST" })
  .validator(tokenSchema)
  .handler(async ({ data }) => {
    try {
      return await requestUser({
        path: "/user",
        method: "get",
        token: data,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) return null;
      throw error;
    }
  });

export const updateUser = createServerFn({ method: "POST" })
  .validator(z.object({ token: tokenSchema, user: UpdateUser.strip() }))
  .handler(({ data }) =>
    requestUser({
      path: "/user",
      method: "put",
      token: data.token,
      body: { user: data.user },
    }),
  );
