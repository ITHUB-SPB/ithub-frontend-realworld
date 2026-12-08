import type { SubmitEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as types from "@repo/contract";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const { formState, register, handleSubmit } = useForm({
      resolver: zodResolver(types.LoginUser),
    });
  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<
    types.UserResponse,
    types.HTTPValidationError,
    types.LoginUser
  >({
    mutationFn: apiClient.auth.login,
    onSuccess: (result) => {
      setAccessToken(result.user.token);
      navigate({ to: "/" });
    },
  });

  // const handleSubmit = (e: SubmitEvent) => {
  //   e.preventDefault();
  //   const formData = new FormData(e.target);
  //   const email = formData.get("email") as string;
  //   const password = formData.get("password") as string;

  //   mutate({ password, email });
  // };

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form
      method="post"
      onSubmit={handleSubmit((data) => { mutate(data)})}>
      {error ? (
        <p>Ошибка: {error.detail?.at(0)?.msg ?? "Неизвестная ошибка"}</p>
      ) : null}

      <input type="email" placeholder="почта" {...register("email")} />
      <p>{formState.errors.email?.message}</p>
      <input type="password" placeholder="Пароль" {...register("password")} />
      <button type="submit">Войти</button>
    </form>
  );
}
