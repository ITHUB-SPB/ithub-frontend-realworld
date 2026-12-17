import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import * as types from "@repo/contract";
import { Navbar, Typography } from "@repo/ui";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

export const Route = createFileRoute("/article/$slug")({
  component: RouteComponent,
});

function RouteComponent() {
  const auth = useAuth();
  const navigate = Route.useNavigate();
  const { slug } = Route.useParams();

  const { data, isPending, error } = useQuery<types.SingleArticleResponse>({
    queryFn: () => apiClient.articles.single({ slug }),
    queryKey: ["articles", "single", slug],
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
      <Navbar
        user={auth.user}
        logoutFn={() => {
          navigate({ to: "/login" });
        }}
      />

      <Typography text={data.article.title} variant="h1" />
      <Typography text={data.article.author.username} variant="regular" />
      <Typography text={data.article.description} variant="regular" />
      <Typography text={data.article.body} variant="regular" />
      <Typography text={new Date(data.article.updatedAt).toLocaleString()} variant="regular" />
    </div>
  );
}
