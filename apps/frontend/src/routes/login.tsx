import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginUser } from "@repo/contract";
import { Button, Form, Input } from "@repo/ui";
import apiClient from "#/api/client";
import { FormErrors, FormLayout } from "#/components/form-layout";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm({ resolver: zodResolver(LoginUser) });
  const { setSession } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const login = useMutation({
    mutationFn: apiClient.auth.login,
    onSuccess: ({ user }) => {
      setSession(user);
      void navigate({ to: "/" });
    },
  });

  return (
    <FormLayout page="auth" title="Sign in">
      <p className="text-xs-center">
        <Link to="/register">Need an account?</Link>
      </p>
      <FormErrors
        messages={[login.error?.message, errors.email?.message, errors.password?.message]}
      />
      <Form
        noValidate
        onSubmit={handleSubmit((data) => login.mutate(data))}
        footer={
          <Button
            className="pull-xs-right"
            kind="primary"
            filled
            size="lg"
            type="submit"
            disabled={login.isPending}
          >
            Sign in
          </Button>
        }
      >
        <fieldset className="form-group">
          <Input
            className="form-control form-control-lg"
            type="email"
            autoComplete="email"
            placeholder="Email"
            aria-label="Email"
            {...register("email")}
          />
        </fieldset>
        <fieldset className="form-group">
          <Input
            className="form-control form-control-lg"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            aria-label="Password"
            {...register("password")}
          />
        </fieldset>
      </Form>
    </FormLayout>
  );
}
