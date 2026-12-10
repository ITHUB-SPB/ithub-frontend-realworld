import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
import useMutation from "#/hooks/use-mutation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as types from "@repo/contract";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.LoginUser),
  });

  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<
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

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form
      method="post"
      onSubmit={handleSubmit((data) => {
        mutate(data);
      })}
    >
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg ?? ""}</p> : null}

      <input type="text" placeholder="Логин" {...register("email")} />
      <p> {formState.errors.email?.message ?? ""}</p>
      <input type="password" placeholder="Пароль" {...register("password")} />
      <p> {formState.errors.password?.message ?? ""}</p>

      <button type="submit">Войти</button>
    </form>
  );
}
