import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateUser } from "@repo/contract";
import { Button } from "@repo/ui";
import api from "../api/client";
import { requireUser, setSession } from "../auth";
import { FormPage, Errors } from "../components/forms";
import { z } from "zod";
export const Route = createFileRoute("/settings")({ beforeLoad: requireUser, component: Settings });
const schema = UpdateUser.extend({
  password: z.union([z.literal(""), z.string().min(8)]).optional(),
});
function Settings() {
  const { user } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const cache = useQueryClient();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: user.username,
      email: user.email,
      bio: user.bio ?? "",
      image: user.image ?? "",
      password: "",
    },
  });
  const save = useMutation({
    mutationFn: (data: UpdateUser) => api.auth.update(data, user.token),
    onSuccess: ({ user: updated }) => {
      setSession(updated);
      cache.clear();
      return navigate({ to: "/profile/$username", params: { username: updated.username } });
    },
  });
  return (
    <FormPage kind="settings" title="Your Settings">
      <Errors fields={formState.errors} error={save.error} />
      <form
        onSubmit={handleSubmit(({ password, ...data }) =>
          save.mutate(password ? { ...data, password } : data),
        )}
      >
        <input
          className="form-control"
          placeholder="URL of profile picture"
          {...register("image")}
        />
        <input
          className="form-control form-control-lg"
          placeholder="Your Name"
          required
          {...register("username")}
        />
        <textarea
          className="form-control"
          rows={6}
          placeholder="Short bio about you"
          {...register("bio")}
        />
        <input
          className="form-control"
          type="email"
          placeholder="Email"
          required
          {...register("email")}
        />
        <input
          className="form-control"
          type="password"
          placeholder="New Password"
          autoComplete="new-password"
          {...register("password")}
        />
        <Button kind="primary" size="lg" filled type="submit" disabled={save.isPending}>
          Update Settings
        </Button>
      </form>
      <hr />
      <Button
        kind="danger"
        onClick={() => {
          setSession(null);
          cache.clear();
          void navigate({ to: "/" });
        }}
      >
        Or click here to logout.
      </Button>
    </FormPage>
  );
}
