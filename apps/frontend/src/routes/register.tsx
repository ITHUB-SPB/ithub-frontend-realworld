import type { SubmitEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
<<<<<<< HEAD
=======
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod'
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
import {useMutation} from "@tanstack/react-query";
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Register,
});

function Register() {
<<<<<<< HEAD
  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPanding, mutate } = useMutation<
=======
const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser)
  })

  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  


  const { error, isPending, mutate } = useMutation<
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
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

<<<<<<< HEAD
  // const handleSubmit = (e: SubmitEvent) => {
=======
  // const onSubmit = (e: SubmitEvent) => {
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
  //   e.preventDefault();
  //   const formData = new FormData(e.target);
  //   const username = formData.get("username") as string;
  //   const password = formData.get("password") as string;

  //   mutate({ password, username });
  // };

<<<<<<< HEAD
  return isPanding ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit}>
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg ?? " "}</p> : null}

      <input type="text" name="username" placeholder="Логин" required />
      <input type="password" name="password" placeholder="Пароль" required />
=======
  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit(data =>{mutate(data)} )}>
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg ?? ""}</p> : null}

      <input type="text" placeholder="Логин" {...register('username')} />
      <p>{formState.errors.username?.message ?? ""}</p>
      <input type="text" placeholder="Почта" {...register('email')} />
      <input type="password"  placeholder="Пароль" {...register('password')} />
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
      <button type="submit">Войти</button>
    </form>
  );
}
