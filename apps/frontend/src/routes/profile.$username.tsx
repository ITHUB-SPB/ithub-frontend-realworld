import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import apiClient from "#/api/client";

export const Route = createFileRoute("/profile/$username")({
  component: Profile,
});

function Profile() {
  const { username } = Route.useParams();
  const { accessToken } = Route.useRouteContext();

  const profileQuery = useQuery({
    queryKey: ["profile", username, accessToken],
    queryFn: () => apiClient.profiles.get({ username, accessToken }),
  });

  if (profileQuery.isPending) {
    return <p>Загрузка...</p>;
  }

  if (profileQuery.error) {
    return <p>Ошибка: {profileQuery.error.message}</p>;
  }

  const profile = profileQuery.data.profile;

  return (
    <div className="profile-page">
      <div className="user-info">
        {profile.image ? (
          <img className="user-img" src={profile.image} alt={profile.username} />
        ) : null}

        <h4>{profile.username}</h4>
        <p>{profile.bio}</p>
      </div>
    </div>
  );
}
