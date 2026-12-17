import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useAuth } from "#/auth";
import apiClient from "#/api/client";

import * as types from "@repo/contract";
import { Navbar, Form, Input, Typography } from "@repo/ui";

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
  const navigate = Route.useNavigate();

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

  if (queryPending || mutatePending) {
    return <p>Loading...</p>;
  }

  return (
    <>
      <Navbar
        user={auth.user}
        logoutFn={() => {
          auth.logout();
          navigate({ to: "/login" });
        }}
      />

      {data?.user.image && <img src={data.user.image} height={200} width={200} />}

      <Form
        header={<Typography text="Настройки" variant="h2" />}
        onSubmit={handleSubmit((data: types.User) => {
          mutate({
            username: data.username,
            email: data.email,
            bio: data.bio,
            image: data.image,
            token: data.token,
          });
        })}
      >
        <Input
          type="text"
          placeholder="Username"
          disabled={mutatePending}
          {...register("username")}
        />
        <p>{formState.errors.username?.message}</p>

        <Input type="email" placeholder="Email" disabled={mutatePending} {...register("email")} />
        <p>{formState.errors.email?.message}</p>

        <Input type="text" placeholder="Bio" disabled={mutatePending} {...register("bio")} />
        <p>{formState.errors.bio?.message}</p>

        <Input type="url" placeholder="Image" disabled={mutatePending} {...register("image")} />
        <p>{formState.errors.image?.message}</p>
      </Form>
    </>
  );
}
