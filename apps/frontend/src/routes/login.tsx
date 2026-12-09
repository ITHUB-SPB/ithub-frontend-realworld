import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/login")({
  component: Login,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (user) {
      throw redirect({ to: "/" });
    }
  },
});

function Login() {
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.LoginUser),
  });

  const { auth } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<
    types.UserResponse,
    types.HTTPValidationError,
    types.LoginUser
  >({
    mutationFn: apiClient.auth.login,
    onSuccess: (result) => {
      auth.login(result.user);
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

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form
      method="post"
      onSubmit={handleSubmit((data) => {
        console.log(data);
        mutate({
          email: data.email,
          password: data.password,
        });
      })}
    >
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg}</p> : null}

      <input type="email" placeholder="Почта" {...register("email")} />
      <p>{formState.errors.email?.message ?? ""}</p>

      <input type="password" placeholder="Пароль" {...register("password")} />
      <p>{formState.errors.password?.message ?? ""}</p>

      <button type="submit">Войти</button>

      <p>
        <Link to="/register">Еще не зарегистрирован</Link>
      </p>
    </form>
  );
}
