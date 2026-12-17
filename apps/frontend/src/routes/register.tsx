import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

import * as types from "@repo/contract";
import { Form, Input, Typography } from "@repo/ui";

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

  const auth = useAuth();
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

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <Form
      header={<Typography text="Register" variant="h2" />}
      onSubmit={handleSubmit((data) => {
        console.log(data);
        mutate({
          email: data.email,
          username: data.username,
          password: data.password,
        });
      })}
    >
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg}</p> : null}

      <Input type="text" placeholder="Логин" {...register("username")} />
      <p>{formState.errors.username?.message ?? ""}</p>

      <Input type="password" placeholder="Пароль" {...register("password")} />
      <p>{formState.errors.password?.message ?? ""}</p>

      <Input type="email" placeholder="Почта" {...register("email")} />
      <p>{formState.errors.email?.message ?? ""}</p>

      <p>
        <Link to="/login">Уже есть аккаунт</Link>
      </p>
    </Form>
  );
}
