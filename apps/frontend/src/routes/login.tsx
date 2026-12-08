import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod'
import {useMutation} from "@tanstack/react-query";
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Login,
}); 

function Login() {
const { login, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser)
  })

function Login() {
  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isLoading, mutate } = useMutation<
    types.LoginResultData,
    types.LoginMutationParams
  >({
    mutationFn: apiClient.auth.login,
    onSuccess: (result) => {
      setAccessToken(result.data.access_token);
      navigate({ to: "/" });
    },
  });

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
      <button type="submit">Войти</button>
    </form>
  );
}
