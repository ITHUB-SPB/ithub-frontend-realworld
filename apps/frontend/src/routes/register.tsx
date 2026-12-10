import type { SubmitEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
import {useMutation} from "@tanstack/react-query";
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Register,
});

function Register() {
  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPanding, mutate } = useMutation<
    types.UserResponse,
    types.HTTPValidationError,
    types.NewUser
  >({
    mutationFn: apiClient.auth.register,
    onSuccess: (result) => {
      setAccessToken(result.user.token);
      navigate({ to: "/" });
    },
  });

  // const handleSubmit = (e: SubmitEvent) => {
  //   e.preventDefault();
  //   const formData = new FormData(e.target);
  //   const username = formData.get("username") as string;
  //   const password = formData.get("password") as string;

  //   mutate({ password, username });
  // };

  return isPanding ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit}>
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg ?? " "}</p> : null}

      <input type="text" name="username" placeholder="Логин" required />
      <input type="password" name="password" placeholder="Пароль" required />
      <button type="submit">Войти</button>
    </form>
  );
}
