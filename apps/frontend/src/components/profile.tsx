import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Pagination } from "@repo/ui";
import apiClient, { pageSize } from "#/api/client";
import { ArticleList } from "./article-list";
import { FollowButton } from "./follow-button";
import { Errors } from "./errors";

export function ProfilePage({
  username,
  page,
  favorites = false,
  token,
  currentUsername,
}: {
  username: string;
  page: number;
  favorites?: boolean;
  token: string | null;
  currentUsername?: string;
}) {
  const profile = useQuery({
    queryKey: ["profile", username, token],
    queryFn: () => apiClient.profiles.get(username, token),
  });
  const options = { token, page, ...(favorites ? { favorited: username } : { author: username }) };
  const articles = useQuery({
    queryKey: ["articles", options],
    queryFn: () => apiClient.articles.list(options),
  });

  if (profile.isPending) return <p className="container page">Loading profile...</p>;
  if (profile.isError)
    return (
      <div className="container page">
        <Errors messages={[profile.error.message]} />
      </div>
    );

  const info = profile.data.profile;
  const params = { username };

  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <img src={info.image || "/avatars/default-avatar.svg"} className="user-img" alt="" />
              <h4>{info.username}</h4>
              <p>{info.bio}</p>
              {currentUsername === info.username ? (
                <Link to="/settings" className="action-btn profile-settings">
                  Edit Profile Settings
                </Link>
              ) : (
                <FollowButton profile={info} token={token} className="action-btn" />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <Link
                    to="/profile/$username"
                    params={params}
                    className={favorites ? "nav-link" : "nav-link active"}
                  >
                    My Articles
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    to="/profile/$username/favorites"
                    params={params}
                    className={favorites ? "nav-link active" : "nav-link"}
                  >
                    Favorited Articles
                  </Link>
                </li>
              </ul>
            </div>
            <ArticleList query={articles} token={token} username={currentUsername} />
            <Pagination
              count={Math.ceil((articles.data?.articlesCount ?? 0) / pageSize)}
              page={page}
              renderPage={(number, className) => (
                <Link
                  to={favorites ? "/profile/$username/favorites" : "/profile/$username"}
                  params={params}
                  search={{ page: number }}
                  className={className}
                >
                  {number}
                </Link>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
