import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Register,
});

function Register() {
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser),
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

  return (
    <main className="container page auth-page">
      <h1>Sign up</h1>
      <p className="form-intro">
        <Link to="/login">Have an account?</Link>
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
                (error instanceof Error ? error.message : "Unable to sign up.")}
            </li>
          </ul>
        )}
        <fieldset disabled={isPending}>
          <label>
            Username
            <input
              type="text"
              autoComplete="username"
              aria-invalid={Boolean(formState.errors.username)}
              {...register("username")}
            />
            {formState.errors.username && (
              <small className="field-error" role="alert">
                {formState.errors.username.message}
              </small>
            )}
          </label>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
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
              autoComplete="new-password"
              aria-invalid={Boolean(formState.errors.password)}
              {...register("password")}
            />
            {formState.errors.password && (
              <small className="field-error" role="alert">
                {formState.errors.password.message}
              </small>
            )}
          </label>
          <button type="submit">{isPending ? "Creating account…" : "Sign up"}</button>
        </fieldset>
      </form>
    </main>
  );
}
