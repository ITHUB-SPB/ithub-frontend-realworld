import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UpdateUser } from "@repo/contract";
import { Button, Typography } from "@repo/ui";
import { updateUser } from "#/api/auth";
import { useSession } from "#/auth";
import { Errors } from "#/components/errors";

export const Route = createFileRoute("/settings")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken || !context.user) throw redirect({ to: "/login" });
    return { accessToken: context.accessToken, user: context.user };
  },
  component: Settings,
});

function Settings() {
  const { user, accessToken, queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const setSession = useSession();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(UpdateUser.extend({ username: z.string().trim().min(1) })),
    defaultValues: {
      username: user.username,
      email: user.email,
      bio: user.bio ?? "",
      image: user.image ?? "",
    },
  });
  const mutation = useMutation({
    mutationFn: (data: UpdateUser) => updateUser({ data: { token: accessToken, user: data } }),
    onSuccess: async ({ user: updated }) => {
      await setSession(updated);
      await queryClient.invalidateQueries();
    },
  });

  return (
    <div className="settings-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">
            <div className="text-xs-center">
              <Typography variant="h1" text="Your Settings" />
            </div>
            <Errors
              messages={[mutation.error?.message, errors.email?.message, errors.username?.message]}
            />
            {mutation.isSuccess && <p role="status">Settings updated.</p>}
            <form noValidate onSubmit={handleSubmit((data) => mutation.mutate(data))}>
              <fieldset className="form-group">
                <input
                  className="form-control"
                  placeholder="URL of profile picture"
                  {...register("image")}
                />
              </fieldset>
              <fieldset className="form-group">
                <input
                  className="form-control form-control-lg"
                  placeholder="Your Name"
                  {...register("username")}
                />
              </fieldset>
              <fieldset className="form-group">
                <textarea
                  className="form-control form-control-lg"
                  rows={8}
                  placeholder="Short bio about you"
                  {...register("bio")}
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
              <Button
                type="submit"
                kind="primary"
                size="lg"
                filled
                className="pull-xs-right"
                disabled={mutation.isPending}
              >
                Update Settings
              </Button>
            </form>
            <hr />
            <Button
              kind="danger"
              disabled={mutation.isPending}
              onClick={async () => {
                await setSession(null);
                await navigate({ to: "/" });
              }}
            >
              Or click here to logout.
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
