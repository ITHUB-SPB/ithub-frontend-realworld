import { createFileRoute, redirect } from "@tanstack/react-router";
import { error } from "console";
import { useQuery } from "@tanstack/react-query";

import * as types from "@repo/contract";


export const Route = createFileRoute("/profile$username")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) {
      throw redirect({ to: "/login" });
    }
  },
  component: Profile,
});

function Profile() {
  const { username } = Route.useParams();

  // const (data, isPending, error) = useQuery<types.ProfileResponse>({

  // })

  return (
    <div className="p-8">

    </div>
  );
}