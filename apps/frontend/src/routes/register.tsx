import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Register,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (user) {
      throw redirect({ to: "/" });
    }
  },
});

function Register() {
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser),
  });

  const { auth } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<
    types.UserResponse,
    types.HTTPValidationError,
    types.NewUser
  >({
    mutationFn: apiClient.auth.register,
    onSuccess: (result) => {
      auth.login(result.user);
      navigate({ to: "/" });
    },
  });

  // const onSubmit = (e: SubmitEvent) => {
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
        mutate({
          username: data.username,
          email: data.email,
          password: data.password,
        });
      })}
    >
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg}</p> : null}

      <input type="text" placeholder="Логин" {...register("username")} />
      <p>{formState.errors.username?.message ?? ""}</p>

      <input type="password" placeholder="Пароль" {...register("password")} />
      <p>{formState.errors.password?.message ?? ""}</p>

      <input type="email" placeholder="Почта" {...register("email")} />
      <p>{formState.errors.email?.message ?? ""}</p>

      <button type="submit">Зарегистрироваться</button>

      <p>
        <Link to="/login">Уже есть аккаунт</Link>
      </p>
    </form>
  );
}
