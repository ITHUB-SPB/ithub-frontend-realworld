import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from 'react-hook-form'
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.LoginUser)
  })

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

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit}>
      {error ? <p>Ошибка: {string(error.message)}</p> : null}

      <input type="text" {...register("email ")} placeholder="Логин"/>
      <p>{formState.errors.email?.message ?? ""}</p>

      <input type="password" {...register("password")}  placeholder="Пароль"/>

       <p>{formState.errors.password?.message ?? ""}</p>
      <button type="submit">Войти</button>
    </form>
  );
}