import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewUser } from "@repo/contract";
import { Button } from "@repo/ui";
import { registerUser } from "#/api/auth";
import { useSession } from "#/auth";
import { AuthLayout } from "#/components/auth-layout";
import { Errors } from "#/components/errors";

export const Route = createFileRoute("/register")({ component: Register });

function Register() {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm({
    resolver: zodResolver(NewUser),
  });
  const setSession = useSession();
  const navigate = Route.useNavigate();
  const mutation = useMutation({
    mutationFn: (data: NewUser) => registerUser({ data }),
    onSuccess: async ({ user }) => {
      await setSession(user);
      await navigate({ to: "/" });
    },
  });

  return (
    <AuthLayout signup>
      <Errors
        messages={[
          mutation.error?.message,
          errors.username?.message,
          errors.email?.message,
          errors.password?.message,
        ]}
      />
      <form noValidate onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <fieldset className="form-group">
          <input
            className="form-control form-control-lg"
            placeholder="Username"
            {...register("username")}
          />
        </fieldset>
        <fieldset className="form-group">
          <input
            className="form-control form-control-lg"
            type="email"
            placeholder="Email"
            {...register("email")}
          />
        </fieldset>
        <fieldset className="form-group">
          <input
            className="form-control form-control-lg"
            type="password"
            placeholder="Password"
            {...register("password")}
          />
        </fieldset>
        <Button
          type="submit"
          kind="primary"
          size="lg"
          filled
          className="pull-xs-right"
          disabled={mutation.isPending}
        >
          Sign up
        </Button>
      </form>
    </AuthLayout>
  );
}
