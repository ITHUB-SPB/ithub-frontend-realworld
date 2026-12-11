import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { ApiError } from "#/api/fetcher";

const profilePath = "/profile/$username";
const pageSize = 20;

type ProfileSearch = { tab?: "favorites"; page?: number };

export const Route = createFileRoute("/profile/$username")({
  validateSearch: (search): ProfileSearch => ({
    tab: search.tab === "favorites" ? "favorites" : undefined,
    page:
      typeof search.page === "number" && Number.isSafeInteger(search.page) && search.page > 1
        ? search.page
        : undefined,
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { username } = Route.useParams();
  const { session } = Route.useRouteContext();
  const { tab, page = 1 } = Route.useSearch();
  const queryClient = useQueryClient();
  const viewer = session?.user.username;
  const profileKey = ["profile", username, viewer] as const;
  const profile = useQuery({
    queryKey: profileKey,
    queryFn: () => apiClient.profiles.get(username, session?.accessToken),
    retry: false,
  });
  const articles = useQuery({
    queryKey: ["articles", username, viewer, tab, page],
    queryFn: () =>
      apiClient.articles.all(
        {
          ...(tab === "favorites" ? { favorited: username } : { author: username }),
          limit: pageSize,
          offset: (page - 1) * pageSize,
        },
        session?.accessToken,
      ),
    enabled: profile.isSuccess,
  });
  const follow = useMutation({
    mutationFn: ({
      accessToken,
      key,
      following,
    }: {
      accessToken: string;
      key: typeof profileKey;
      following: boolean;
    }) => apiClient.profiles.setFollowing(accessToken, key[1], following),
    onSuccess: async (updatedProfile, { key }) => {
      await queryClient.cancelQueries({ queryKey: key, exact: true });
      queryClient.setQueryData(key, updatedProfile);
    },
  });

  if (profile.isPending)
    return (
      <main className="route-page" role="status">
        Loading profile…
      </main>
    );
  if (profile.isError) {
    const message =
      profile.error instanceof ApiError && profile.error.status === 404
        ? "Profile not found."
        : profile.error.message;
    return (
      <main className="route-page" role="alert">
        {message}
      </main>
    );
  }

  const { bio, image, following } = profile.data;
  const isOwnProfile = viewer === profile.data.username;

  return (
    <main className="route-page profile-page">
      <header className="user-info">
        {image && <img className="user-img" src={image} alt="" />}
        <h1>{profile.data.username}</h1>
        {bio && <p>{bio}</p>}
        {isOwnProfile && <Link to="/settings">Edit Profile Settings</Link>}
        {session && !isOwnProfile && (
          <button
            type="button"
            disabled={follow.isPending}
            onClick={() =>
              follow.mutate({
                accessToken: session.accessToken,
                key: profileKey,
                following: !following,
              })
            }
          >
            {following ? "Unfollow" : "Follow"}
          </button>
        )}
        {follow.error && follow.variables?.key[1] === username && (
          <p className="error-messages" role="alert">
            {follow.error.message}
          </p>
        )}
      </header>

      <nav className="profile-links" aria-label="Profile articles">
        <Link
          to={profilePath}
          params={{ username }}
          search={{ tab: undefined }}
          activeOptions={{ explicitUndefined: true }}
        >
          Articles
        </Link>
        <Link to={profilePath} params={{ username }} search={{ tab: "favorites" }}>
          Favorited
        </Link>
      </nav>
      {articles.isPending && <p role="status">Loading articles…</p>}
      {articles.isError && <p role="alert">{articles.error.message}</p>}
      {articles.data && (
        <>
          {articles.data.articles.length ? (
            articles.data.articles.map((article) => (
              <article key={article.slug} className="article-preview">
                <h2>{article.title}</h2>
                <p>{article.description}</p>
              </article>
            ))
          ) : (
            <p className="empty-feed-message">No articles here.</p>
          )}
          {(page > 1 || page * pageSize < articles.data.articlesCount) && (
            <nav className="profile-links" aria-label="Pagination">
              {page > 1 && (
                <Link to={profilePath} params={{ username }} search={{ tab, page: page - 1 }}>
                  Previous
                </Link>
              )}
              {page * pageSize < articles.data.articlesCount && (
                <Link to={profilePath} params={{ username }} search={{ tab, page: page + 1 }}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </main>
  );
}
