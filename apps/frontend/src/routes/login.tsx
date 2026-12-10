import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from 'react-hook-form'
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "#/api/client";
<<<<<<< HEAD
=======
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod'
import {useMutation} from "@tanstack/react-query";
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Login,
}); 

function Login() {
const { login, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser)
  })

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

<<<<<<< HEAD
  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit}>
      {error ? <p>Ошибка: {string(error.message)}</p> : null}

      <input type="text" {...register("email ")} placeholder="Логин"/>
      <p>{formState.errors.email?.message ?? ""}</p>

      <input type="password" {...register("password")}  placeholder="Пароль"/>

       <p>{formState.errors.password?.message ?? ""}</p>
=======
  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    mutate({ password, username });
  };

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit(data =>{mutate(data)} )}>
      {error ? <p>Ошибка: {error.detail?.at(0)?.msg ?? ""}</p> : null}

      <input type="text" placeholder="Логин" {...login('username')} />
      <p>{formState.errors.username?.message ?? ""}</p>
      
      <input type="password"  placeholder="Пароль" {...login('password')} />
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
      <button type="submit">Войти</button>
    </form>
  );
}