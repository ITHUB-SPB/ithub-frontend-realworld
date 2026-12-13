import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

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
    <div>
      {data?.profile.image ? (
        <img height="300" width="300" src={data.profile.image} />
      ) : (
        <p>
          <i>user image is missing</i>
        </p>
      )}

      <p>{data?.profile.username}</p>
      <p>bio: {data?.profile.bio ?? <i>none</i>}</p>
      <p>following: {data?.profile.following ? "yeah" : "nah"}</p>

      <Link to="/profile/$username/favorites" params={{ username }}>
        user favorites
      </Link>
    </div>
  );
}
