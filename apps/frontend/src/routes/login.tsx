import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "#/api/client";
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
    types.LoginUser
  >({
    mutationFn: apiClient.auth.login,
    onSuccess: (result) => {
      setAccessToken(result.user.token);
      navigate({ to: "/" });
    },
  });

  return (
    <main className="container page auth-page">
      <h1>Sign in</h1>
      <p className="form-intro">
        <Link to="/register">Need an account?</Link>
      </p>
      <form
        className="entry-form"
        method="post"
        onSubmit={handleSubmit((data) => {
          mutate(data);
        })}
      >
        {error && (
          <ul className="error-messages" role="alert">
            <li>
              {error.detail?.at(0)?.msg ??
                (error instanceof Error ? error.message : "Unable to sign in.")}
            </li>
          </ul>
        )}
        <fieldset disabled={isPending}>
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              aria-invalid={Boolean(formState.errors.email)}
              {...register("email")}
            />
            {formState.errors.email && (
              <small className="field-error" role="alert">
                {formState.errors.email.message}
              </small>
            )}
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(formState.errors.password)}
              {...register("password")}
            />
            {formState.errors.password && (
              <small className="field-error" role="alert">
                {formState.errors.password.message}
              </small>
            )}
          </label>
          <button type="submit">{isPending ? "Signing in…" : "Sign in"}</button>
        </fieldset>
      </form>
    </main>
  );
}
