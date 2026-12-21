import { Button } from "@repo/ui";
import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouteContext } from "@tanstack/react-router";
import type { Profile } from "@repo/contract";
import apiClient from "#/api/client";
import { FormErrors } from "./form-layout";

export function FollowButton({ profile }: { profile: Profile }) {
  const { user } = useRouteContext({ from: "__root__" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const mutationKey = ["follow", profile.username];
  const pending = useIsMutating({ mutationKey }) > 0;

  const follow = useMutation({
    mutationKey,
    mutationFn: (token: string) =>
      apiClient.profiles.follow(profile.username, token, profile.following),
    onSuccess: (data, token) => {
      queryClient.setQueryData(["profile", token, profile.username], data);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ["article", token] }),
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
      ]);
    },
  });

  return (
    <>
      <Button
        kind="secondary"
        size="sm"
        filled={profile.following}
        disabled={pending}
        icon={
          <i
            className={profile.following ? "ion-minus-round" : "ion-plus-round"}
            aria-hidden="true"
          />
        }
        onClick={() => (user ? follow.mutate(user.token) : void navigate({ to: "/login" }))}
      >
        {profile.following ? "Unfollow" : "Follow"} {profile.username}
      </Button>
      <FormErrors messages={[follow.error?.message]} />
    </>
  );
}
