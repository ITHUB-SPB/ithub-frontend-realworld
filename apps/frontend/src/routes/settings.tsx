import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateUser, type UpdateUser as User } from "@repo/contract";
import apiClient from "#/api/client";

export const Route = createFileRoute("/settings")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
  },
  component: Settings,
});

function Settings() {
  const { user, accessToken, setAccessToken, setUser } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  if (!user)
    return (
      <main className="container page settings-page">
        <p className="status-message" role="status">
          Loading settings…
        </p>
      </main>
    );
  return (
    <SettingsForm
      user={user}
      accessToken={accessToken!}
      onUpdate={(result) => {
        setUser(result);
        setAccessToken(result.token);
      }}
      onLogout={() => {
        setAccessToken(null);
        navigate({ to: "/login" });
      }}
    />
  );
}

function SettingsForm({
  user,
  accessToken,
  onUpdate,
  onLogout,
}: {
  user: import("@repo/contract").User;
  accessToken: string;
  onUpdate: (user: import("@repo/contract").User) => void;
  onLogout: () => void;
}) {
  const { register, handleSubmit, formState } = useForm<User>({
    resolver: zodResolver(UpdateUser),
    defaultValues: {
      username: user.username,
      email: user.email,
      bio: user.bio ?? "",
      image: user.image ?? "",
    },
  });
  const mutation = useMutation({
    mutationFn: (data: User) => apiClient.auth.update(data, accessToken),
    onSuccess: (result) => onUpdate(result.user),
  });
  return (
    <main className="container page settings-page">
      <h1>Your Settings</h1>
      {mutation.error && (
        <ul className="error-messages" role="alert">
          <li>{mutation.error.message}</li>
        </ul>
      )}
      {mutation.isSuccess && (
        <p className="status-message" role="status">
          Settings saved.
        </p>
      )}
      <form className="entry-form" onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <fieldset disabled={mutation.isPending}>
          <label>
            Profile picture URL
            <input placeholder="URL of profile picture" {...register("image")} />
          </label>
          <label>
            Username
            <input placeholder="Your Name" autoComplete="username" {...register("username")} />
          </label>
          <label>
            Bio
            <textarea rows={4} placeholder="Short bio about you" {...register("bio")} />
          </label>
          <label>
            Email
            <input
              type="email"
              placeholder="Email"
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
          <button type="submit">{mutation.isPending ? "Saving…" : "Update Settings"}</button>
        </fieldset>
      </form>
      <button
        type="button"
        className="btn-outline-danger text-button logout-button"
        onClick={onLogout}
      >
        Or click here to logout
      </button>
    </main>
  );
}
