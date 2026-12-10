import { useEffect } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as types from "@repo/contract";
import apiClient from "#/api/client";

export const Route = createFileRoute("/settings")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) {
      throw redirect({ to: "/" });
    }
  },
  component: Settings,
});

function Settings() {
  const { accessToken, setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const userQuery = useQuery({
    queryKey: ["user", accessToken],
    queryFn: () => apiClient.auth.me({ accessToken }),
  });

  const { register, formState, handleSubmit, reset } = useForm({
    resolver: zodResolver(types.UpdateUser),
    defaultValues: { username: "", email: "", bio: "", image: "" },
  });

  useEffect(() => {
    if (!userQuery.data) {
      return;
    }

    reset({
      username: userQuery.data.user.username,
      email: userQuery.data.user.email,
      bio: userQuery.data.user.bio ?? "",
      image: userQuery.data.user.image ?? "",
    });
  }, [userQuery.data, reset]);

  const updateMutation = useMutation<
    types.UserResponse,
    Error,
    types.UpdateUser
  >({
    mutationFn: (user) =>
      apiClient.auth.update({ user, accessToken: accessToken ?? "" }),
    onSuccess: (result) => {
      reset({
        username: result.user.username,
        email: result.user.email,
        bio: result.user.bio ?? "",
        image: result.user.image ?? "",
      });
    },
  });

  const handleLogout = () => {
    setAccessToken(null);
    navigate({ to: "/login" });
  };

  if (userQuery.isPending) {
    return <p>Загрузка...</p>;
  }

  if (userQuery.error) {
    return <p>Ошибка: {userQuery.error.message}</p>;
  }

  return (
    <div className="settings-page">
      <h1>Your Settings</h1>

      {updateMutation.error ? (
        <p className="error-messages">Ошибка: {updateMutation.error.message}</p>
      ) : null}
      {updateMutation.isSuccess ? <p>Настройки сохранены</p> : null}

      <form onSubmit={handleSubmit((user) => updateMutation.mutate(user))}>
        <fieldset>
          <fieldset className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="URL of profile picture"
              {...register("image")}
            />
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control form-control-lg"
              type="text"
              placeholder="Your Name"
              {...register("username")}
            />
            <p>{formState.errors.username?.message}</p>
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
            <p>{formState.errors.email?.message}</p>
          </fieldset>

          <button
            className="btn btn-lg btn-primary pull-xs-right"
            type="submit"
            disabled={updateMutation.isPending}
          >
            Update Settings
          </button>
        </fieldset>
      </form>

      <hr />

      <button className="btn btn-outline-danger" type="button" onClick={handleLogout}>
        выйти из аккаунта
      </button>
    </div>
  );
}
