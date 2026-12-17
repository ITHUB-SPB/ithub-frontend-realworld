import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import * as types from "@repo/contract";
import { Navbar, Typography } from "@repo/ui";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

export const Route = createFileRoute("/profile/$username")({
  component: UserProfile,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function UserProfile() {
  const auth = useAuth();
  const { username } = Route.useParams();

  const { data, isPending, error } = useQuery<types.ProfileResponse>({
    queryFn: () => apiClient.profile.user({ username }),
    queryKey: ["profile", username],
    retry: false,
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error.message}</div>;
  }

  return (
    <>
      <Navbar user={auth.user} />

      {data?.profile.image && <img height="200" width="200" src={data.profile.image} />}

      <section style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
        <Typography text={data.profile.username} variant="h1" />

        <div>
          <Typography text="Bio" variant="h2" />
          <Typography text={data.profile.bio || "Null"} variant="regular" />
        </div>

        <Link to="/profile/$username/favorites" params={{ username }}>
          <Typography text="User favorites" variant="h2" />
        </Link>
      </section>
    </>
  );
}
