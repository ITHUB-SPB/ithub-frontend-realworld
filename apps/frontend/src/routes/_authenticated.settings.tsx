import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateUser } from "@repo/contract";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import apiClient from "#/api/client";

export const Route = createFileRoute("/_authenticated/settings")({
  component: Settings,
});

function Settings() {
  const {
    auth,
    session: { accessToken, user },
  } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(UpdateUser),
    defaultValues: {
      username: user.username,
      email: user.email,
      bio: user.bio ?? "",
      image: user.image ?? "",
    },
  });
  const save = useMutation({
    mutationFn: (input: UpdateUser) => apiClient.auth.updateMe(accessToken, input),
    onSuccess: async (updatedUser) => {
      auth.setUser(updatedUser);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      await navigate({ to: "/profile/$username", params: { username: updatedUser.username } });
    },
  });

  function logout() {
    auth.setUser(null);
    return navigate({ to: "/", replace: true });
  }

  return (
    <main className="route-page settings-page">
      <h1>Your Settings</h1>
      <form noValidate onSubmit={handleSubmit((input) => save.mutate(input))}>
        {save.error && (
          <p className="error-messages" role="alert">
            {save.error.message}
          </p>
        )}
        <fieldset disabled={save.isPending}>
          <label>
            Username <input type="text" autoComplete="username" {...register("username")} />
          </label>
          <label>
            Email <input type="email" autoComplete="email" {...register("email")} />
            {errors.email && <small role="alert">Enter a valid email address.</small>}
          </label>
          <label>
            Bio <textarea rows={4} {...register("bio")} />
          </label>
          <label>
            Profile picture URL <input type="url" {...register("image")} />
          </label>
          <button type="submit">{save.isPending ? "Saving…" : "Update Settings"}</button>
        </fieldset>
      </form>
      <button type="button" disabled={save.isPending} onClick={logout}>
        Or click here to logout
      </button>
    </main>
  );
}
