import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { useMutation } from "@tanstack/react-query";
import * as types from "@repo/contract";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export const Route = createFileRoute("/register")({
  component: Register,
});

function Register() {
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser),
  });

  const { auth } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<types.UserResponse, Error, types.NewUser>({
    mutationFn: apiClient.auth.register,
    onSuccess: (result) => {
      auth.setUser(result.user);
      return navigate({ to: "/" });
    },
  });

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit((data) => mutate(data))}>
      {error ? <p role="alert">Ошибка: {error.message}</p> : null}

      <input type="text" placeholder="Логин" {...register("username")} />
      <input type="email" placeholder="Email" {...register("email")} />
      <input type="password" placeholder="Пароль" {...register("password")} />

      <button type="submit">Войти</button>
    </form>
  );
}
