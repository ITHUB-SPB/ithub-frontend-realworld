import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { Profile, User } from "@repo/contract";
import { Avatar, Button, NavItem } from "@repo/ui";
import api from "../api/client";
import { Errors } from "./forms";
import { Articles, pageHref } from "./feed";
export function Follow({ profile, user }: { profile: Profile; user: User | null }) {
  const cache = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: () => api.profiles.follow(profile.username, profile.following, user!.token),
    onSuccess: (result) => {
      cache.setQueryData(["profile", profile.username, user?.token], result);
      return Promise.all(
        ["articles", "article"].map((key) => cache.invalidateQueries({ queryKey: [key] })),
      );
    },
  });
  return (
    <>
      <Button
        kind="secondary"
        size="sm"
        filled={profile.following}
        disabled={mutation.isPending}
        onClick={() => (user ? mutation.mutate() : void navigate({ to: "/login" }))}
      >
        {profile.following ? "Unfollow" : "Follow"} {profile.username}
      </Button>
      <Errors error={mutation.error} />
    </>
  );
}
export function ProfilePage({
  username,
  user,
  page,
  favorites = false,
}: {
  username: string;
  user: User | null;
  page: number;
  favorites?: boolean;
}) {
  const query = useQuery({
    queryKey: ["profile", username, user?.token],
    queryFn: () => api.profiles.get(username, user?.token ?? null),
  });
  const profile = query.data?.profile;
  const path = "/profile/" + encodeURIComponent(username);
  return (
    <div className="profile-page">
      {query.isPending ? (
        <p className="container">Loading profile…</p>
      ) : (
        <Errors error={query.error} />
      )}
      {profile && (
        <>
          <div className="user-info">
            <div className="container">
              <Avatar image={profile.image} className="user-img" />
              <h4>{profile.username}</h4>
              <p>{profile.bio}</p>
              {username === user?.username ? (
                <a className="btn btn-sm btn-outline-secondary" href="/settings">
                  Edit Profile Settings
                </a>
              ) : (
                <Follow profile={profile} user={user} />
              )}
            </div>
          </div>
          <div className="container page">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <NavItem href={path} label="My Articles" isActive={!favorites} />
                <NavItem
                  href={path + "/favorites"}
                  label="Favorited Articles"
                  isActive={favorites}
                />
              </ul>
            </div>
            <Articles
              user={user}
              page={page}
              href={(n) => pageHref(path + (favorites ? "/favorites" : ""), n)}
              filters={favorites ? { favorited: username } : { author: username }}
            />
          </div>
        </>
      )}
    </div>
  );
}
