import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "#/api/client";

export const Route = createFileRoute("/profile/$username")({ component: Profile });

function Profile() {
  const { username } = Route.useParams();

  const { accessToken, user } = Route.useRouteContext();

  const [favorite, setFavorite] = useState(false);

  const queryClient = useQueryClient();

  const profile = useQuery({
    queryKey: ["profile", username, accessToken],
    queryFn: () => apiClient.profiles.get(username, accessToken),
  });

  const articles = useQuery({
    queryKey: ["profile-articles", username, favorite, accessToken],
    queryFn: () => apiClient.articles.byProfile(username, favorite, accessToken),
  });

  const follow = useMutation({
    mutationFn: () =>
      apiClient.profiles.follow(username, accessToken!, profile.data!.profile.following),
    onSuccess: (data) => queryClient.setQueryData(["profile", username, accessToken], data),
  });
  if (profile.isPending)
    return (
      <main className="container page profile-page">
        <p className="status-message" role="status">
          Loading profile…
        </p>
      </main>
    );

  if (profile.error)
    return (
      <main className="container page profile-page">
        <ul className="error-messages" role="alert">
          <li>{profile.error.message}</li>
        </ul>
      </main>
    );

  const info = profile.data.profile;

  return (
    <main className="container page profile-page">
      <div className="user-info">
        <div className="profile-identity">
          <img src={info.image || "/default-avatar.svg"} className="user-img" alt="" />
          <div>
            <h1>{info.username}</h1>
            {info.bio && <p>{info.bio}</p>}
          </div>
        </div>
        {user?.username === username ? (
          <Link to="/settings">Edit Profile Settings</Link>
        ) : accessToken ? (
          <button type="button" disabled={follow.isPending} onClick={() => follow.mutate()}>
            {info.following ? "Unfollow" : "Follow"} {info.username}
          </button>
        ) : (
          <Link to="/login">Sign in to follow</Link>
        )}
        {follow.error && (
          <ul className="error-messages" role="alert">
            <li>{follow.error.message}</li>
          </ul>
        )}
      </div>
      <div className="feed-toggle" role="group" aria-label="Profile articles">
        <button
          type="button"
          className="text-button"
          aria-pressed={!favorite}
          onClick={() => setFavorite(false)}
        >
          My Articles
        </button>
        <button
          type="button"
          className="text-button"
          aria-pressed={favorite}
          onClick={() => setFavorite(true)}
        >
          Favorited Articles
        </button>
      </div>
      {articles.isPending && (
        <p className="status-message" role="status">
          Loading articles…
        </p>
      )}
      {articles.error && (
        <ul className="error-messages" role="alert">
          <li>{articles.error.message}</li>
        </ul>
      )}
      {articles.data?.articles.length === 0 && (
        <div className="empty-feed-message">No articles here yet.</div>
      )}
      {articles.data?.articles.map((article) => (
        <div className="article-preview" key={article.slug}>
          <div className="article-meta">
            <img src={article.author.image || "/default-avatar.svg"} alt="" />
            <Link
              className="author"
              to="/profile/$username"
              params={{ username: article.author.username }}
            >
              {article.author.username}
            </Link>
            <span className="favorite-count">
              <span aria-hidden="true">♥</span> {article.favoritesCount}
            </span>
          </div>
          <Link className="preview-link" to="/article/$slug" params={{ slug: article.slug }}>
            <h2>{article.title}</h2>
            <p>{article.description}</p>
          </Link>
        </div>
      ))}
    </main>
  );
}
