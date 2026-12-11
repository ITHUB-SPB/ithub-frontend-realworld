import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as types from "@repo/contract";
import { useForm } from "react-hook-form";
import apiClient from "#/api/client";

export const Route = createFileRoute("/login")({
  validateSearch: (search): { redirect?: "/editor" | "/settings" } => ({
    redirect:
      search.redirect === "/editor" || search.redirect === "/settings"
        ? search.redirect
        : undefined,
  }),
  component: Login,
});

function Login() {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm({
    resolver: zodResolver(types.LoginUser),
  });

  const { auth } = Route.useRouteContext();
  const { redirect } = Route.useSearch();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<types.UserResponse, Error, types.LoginUser>({
    mutationFn: apiClient.auth.login,
    onSuccess: (result) => {
      auth.setUser(result.user);
      return navigate({ to: redirect ?? "/", replace: true });
    },
  });

  return (
    <form method="post" noValidate onSubmit={handleSubmit((data) => mutate(data))}>
      {error ? (
        <p className="error-messages" role="alert">
          Ошибка: {error.message}
        </p>
      ) : null}

      <input
        type="email"
        autoComplete="username"
        placeholder="Email"
        aria-label="Email"
        aria-invalid={errors.email ? true : undefined}
        aria-describedby={errors.email ? "login-email-error" : undefined}
        {...register("email")}
      />
      {errors.email ? (
        <small id="login-email-error" role="alert">
          Введите корректный email.
        </small>
      ) : null}

      <input
        type="password"
        autoComplete="current-password"
        placeholder="Пароль"
        aria-label="Пароль"
        aria-invalid={errors.password ? true : undefined}
        aria-describedby={errors.password ? "login-password-error" : undefined}
        {...register("password")}
      />
      {errors.password ? (
        <small id="login-password-error" role="alert">
          Введите пароль.
        </small>
      ) : null}

      <button type="submit" disabled={isPending}>
        {isPending ? "Загрузка..." : "Войти"}
      </button>
    </form>
  );
}
