import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@repo/ui";
import type { Profile } from "@repo/contract";
import apiClient from "#/api/client";
import { Errors } from "./errors";

export function FollowButton({
  profile,
  token,
  className,
}: {
  profile: Profile;
  token: string | null;
  className?: string;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: (accessToken: string) =>
      apiClient.profiles.follow(profile.username, accessToken, profile.following),
    onSuccess: async (data) => {
      queryClient.setQueryData(["profile", profile.username, token], data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["article"] }),
      ]);
    },
  });

  return (
    <>
      <Button
        kind="secondary"
        size="sm"
        className={className}
        filled={profile.following}
        disabled={mutation.isPending}
        onClick={() => (token ? mutation.mutate(token) : navigate({ to: "/login" }))}
      >
        {profile.following ? "Unfollow" : "Follow"} {profile.username}
      </Button>
      <Errors messages={[mutation.error?.message]} />
    </>
  );
}
