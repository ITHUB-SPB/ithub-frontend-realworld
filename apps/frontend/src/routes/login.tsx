import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

import * as types from "@repo/contract";
import { Form, Input, Typography } from "@repo/ui";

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

  const auth = useAuth();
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

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <Form
      header={<Typography text="Sign in" variant="h2" />}
      onSubmit={handleSubmit((data) => {
        console.log(data);
        mutate({
          email: data.email,
          password: data.password,
        });
      })}
    >
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg}</p> : null}

      <Input type="email" placeholder="Почта" {...register("email")} />
      <p>{formState.errors.email?.message ?? ""}</p>

      <Input type="password" placeholder="Пароль" {...register("password")} />
      <p>{formState.errors.password?.message ?? ""}</p>

      <p>
        <Link to="/register">Еще не зарегистрирован</Link>
      </p>
    </Form>
  );
}
