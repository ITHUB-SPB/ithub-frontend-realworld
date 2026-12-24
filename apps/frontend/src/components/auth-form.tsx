import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginUser, NewUser, type UserResponse } from "@repo/contract";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@repo/ui";
import api from "../api/client";
import { setSession } from "../auth";
import { Errors, FormPage } from "./forms";

export function AuthForm({ signup = false }: { signup?: boolean }) {
  const navigate = useNavigate();
  const cache = useQueryClient();
  const { register, handleSubmit, formState } = useForm<LoginUser | NewUser>({
    resolver: zodResolver(signup ? NewUser : LoginUser),
  });
  const mutation = useMutation<UserResponse, Error, LoginUser | NewUser>({
    mutationFn: (user) => (signup ? api.auth.register(user as NewUser) : api.auth.login(user)),
    onSuccess: ({ user }) => {
      cache.clear();
      setSession(user);
      return navigate({ to: "/" });
    },
  });
  const title = signup ? "Sign up" : "Sign in";
  return (
    <FormPage kind="auth" title={title}>
      <p className="text-xs-center">
        {signup ? (
          <Link to="/login">Have an account?</Link>
        ) : (
          <Link to="/register">Need an account?</Link>
        )}
      </p>
      <Errors fields={formState.errors} error={mutation.error} />
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        {signup && (
          <input
            className="form-control form-control-lg"
            placeholder="Username"
            autoComplete="username"
            required
            {...register("username")}
          />
        )}
        <input
          className="form-control form-control-lg"
          type="email"
          placeholder="Email"
          autoComplete="email"
          required
          {...register("email")}
        />
        <input
          className="form-control form-control-lg"
          type="password"
          placeholder="Password"
          autoComplete={signup ? "new-password" : "current-password"}
          required
          {...register("password")}
        />
        <Button kind="primary" size="lg" filled type="submit" disabled={mutation.isPending}>
          {title}
        </Button>
      </form>
    </FormPage>
  );
}
