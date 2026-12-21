import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewUser } from "@repo/contract";
import { Button, Form, Input } from "@repo/ui";
import apiClient from "#/api/client";
import { FormErrors, FormLayout } from "#/components/form-layout";

export const Route = createFileRoute("/register")({ component: Register });

function Register() {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm({ resolver: zodResolver(NewUser) });
  const { setSession } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const signup = useMutation({
    mutationFn: apiClient.auth.register,
    onSuccess: ({ user }) => {
      setSession(user);
      void navigate({ to: "/" });
    },
  });

  return (
    <FormLayout page="auth" title="Sign up">
      <p className="text-xs-center">
        <Link to="/login">Have an account?</Link>
      </p>
      <FormErrors
        messages={[
          signup.error?.message,
          errors.username?.message,
          errors.email?.message,
          errors.password?.message,
        ]}
      />
      <Form
        noValidate
        onSubmit={handleSubmit((data) => signup.mutate(data))}
        footer={
          <Button
            className="pull-xs-right"
            kind="primary"
            filled
            size="lg"
            type="submit"
            disabled={signup.isPending}
          >
            Sign up
          </Button>
        }
      >
        <fieldset className="form-group">
          <Input
            className="form-control form-control-lg"
            autoComplete="username"
            placeholder="Username"
            aria-label="Username"
            {...register("username")}
          />
        </fieldset>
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
            autoComplete="new-password"
            placeholder="Password"
            aria-label="Password"
            {...register("password")}
          />
        </fieldset>
      </Form>
    </FormLayout>
  );
}
