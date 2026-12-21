import { Outlet, createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Typography, defaultAvatar } from "@repo/ui";
import apiClient from "#/api/client";
import { FollowButton } from "#/components/follow-button";
import { FormErrors } from "#/components/form-layout";

export const Route = createFileRoute("/profile/$username")({ component: Profile });

function Profile() {
  const { username } = Route.useParams();
  const { user } = Route.useRouteContext();
  const token = user?.token ?? null;

  const profile = useQuery({
    queryKey: ["profile", token, username],
    queryFn: () => apiClient.profiles.get(username, token),
  });

  if (profile.isPending)
    return (
      <p className="container page" role="status">
        Loading profile...
      </p>
    );
  if (profile.isError)
    return (
      <div className="container page">
        <FormErrors messages={[profile.error.message]} />
      </div>
    );

  const info = profile.data.profile;
  const isOwnProfile = user?.username === info.username;

  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <img src={info.image || defaultAvatar} className="user-img" alt="" />
              <Typography variant="h4" text={info.username} />
              <p>{info.bio}</p>
              <div className="profile-actions">
                {isOwnProfile ? (
                  <Link to="/settings" className="action-link">
                    Edit Profile Settings
                  </Link>
                ) : (
                  <FollowButton profile={info} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container page">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="feed-tabs nav nav-pills outline-active">
                <li>
                  <Link
                    to="/profile/$username"
                    params={{ username }}
                    className="nav-link"
                    activeOptions={{ exact: true, includeSearch: false }}
                  >
                    My Articles
                  </Link>
                </li>
                <li>
                  <Link
                    to="/profile/$username/favorites"
                    params={{ username }}
                    className="nav-link"
                    activeOptions={{ exact: true, includeSearch: false }}
                  >
                    Favorited Articles
                  </Link>
                </li>
                {isOwnProfile && (
                  <li>
                    <Link
                      to="/profile/$username/drafts"
                      params={{ username }}
                      className="nav-link"
                      activeOptions={{ exact: true, includeSearch: false }}
                    >
                      My Drafts
                    </Link>
                  </li>
                )}
              </ul>
            </div>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
