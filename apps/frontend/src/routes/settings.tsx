import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UpdateUser, type User } from "@repo/contract";
import { Button, Form, Input } from "@repo/ui";
import apiClient from "#/api/client";
import { FormErrors, FormLayout } from "#/components/form-layout";

const settingsSchema = UpdateUser.extend({
  username: z.string().trim().min(1),
  email: z.email(),
  password: z.union([z.literal(""), z.string().min(8)]),
});

export const Route = createFileRoute("/settings")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
  },
  component: Settings,
});

function Settings() {
  const { user, authState } = Route.useRouteContext();

  return (
    <FormLayout page="settings" title="Your Settings">
      {user ? (
        <SettingsForm user={user} />
      ) : authState === "unavailable" ? (
        <FormErrors messages={["Settings are temporarily unavailable."]} />
      ) : (
        <p role="status">Loading settings...</p>
      )}
    </FormLayout>
  );
}

function SettingsForm({ user }: { user: User }) {
  const { setSession } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
      bio: user.bio ?? "",
      image: user.image ?? "",
      password: "",
    },
  });

  const update = useMutation({
    mutationFn: ({ password, ...data }: z.output<typeof settingsSchema>) =>
      apiClient.auth.update({ ...data, ...(password ? { password } : {}) }, user.token),
    onSuccess: async (result) => {
      setSession(result.user);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["profile"] }),
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["article"] }),
        queryClient.invalidateQueries({ queryKey: ["comments"] }),
      ]);
      await navigate({ to: "/profile/$username", params: { username: result.user.username } });
    },
  });

  return (
    <>
      <FormErrors
        messages={[
          update.error?.message,
          errors.username?.message,
          errors.email?.message,
          errors.password?.message,
        ]}
      />
      <Form
        className="settings-form"
        noValidate
        onSubmit={handleSubmit((data) => update.mutate(data))}
        footer={
          <Button
            className="pull-xs-right"
            kind="primary"
            size="lg"
            filled
            type="submit"
            disabled={update.isPending}
          >
            Update Settings
          </Button>
        }
      >
        <fieldset className="form-group">
          <Input
            className="form-control"
            placeholder="URL of profile picture"
            aria-label="URL of profile picture"
            {...register("image")}
          />
        </fieldset>
        <fieldset className="form-group">
          <Input
            className="form-control form-control-lg"
            placeholder="Your Name"
            aria-label="Your Name"
            {...register("username")}
          />
        </fieldset>
        <fieldset className="form-group">
          <textarea
            className="form-control form-control-lg"
            rows={8}
            placeholder="Short bio about you"
            aria-label="Short bio about you"
            {...register("bio")}
          />
        </fieldset>
        <fieldset className="form-group">
          <Input
            className="form-control form-control-lg"
            type="email"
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
            placeholder="New Password"
            aria-label="New Password"
            {...register("password")}
          />
        </fieldset>
      </Form>
      <hr />
      <Button
        kind="danger"
        onClick={() => {
          setSession(null);
          void navigate({ to: "/" });
        }}
      >
        Or click here to logout.
      </Button>
    </>
  );
}
