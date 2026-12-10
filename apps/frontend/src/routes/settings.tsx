import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useAuth } from "#/auth";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/settings")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  const auth = useAuth();

  const {
    data,
    isPending: queryPending,
    error: queryError,
  } = useQuery<types.UserResponse>({
    queryFn: () => apiClient.profile.me({ accessToken: auth.accessToken! }),
    queryKey: ["profile", "me", auth.accessToken],
  });

  const {
    mutate,
    isPending: mutatePending,
    error: mutateError,
  } = useMutation<types.UpdateUserRequest, types.HTTPValidationError, types.User>({
    mutationFn: apiClient.profile.update,
    onSuccess: () => {
      console.log("Successfully updated");
    },
  });

  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.User),
    values: data
      ? {
          username: data?.user.username,
          email: data?.user.email,
          bio: data?.user.bio,
          image: data?.user.image,
          token: auth.accessToken!,
        }
      : undefined,
  });

  if (queryPending) {
    return <p>Loading...</p>;
  }

  return (
    <form
      action="put"
      onSubmit={handleSubmit((data: types.User) => {
        console.log(data);
        mutate({
          username: data.username,
          email: data.email,
          bio: data.bio,
          image: data.image,
          token: data.token,
        });
      })}
    >
      <input
        type="text"
        placeholder="Username"
        disabled={mutatePending}
        {...register("username")}
      />
      <p>{formState.errors.username?.message}</p>

      <input type="email" placeholder="Email" disabled={mutatePending} {...register("email")} />
      <p>{formState.errors.email?.message}</p>

      <input type="text" placeholder="Bio" disabled={mutatePending} {...register("bio")} />
      <p>{formState.errors.bio?.message}</p>

      <input type="url" placeholder="Image" disabled={mutatePending} {...register("image")} />
      <p>{formState.errors.image?.message}</p>

      <button type="submit" disabled={mutatePending}>
        Save
      </button>
    </form>
  );
}
