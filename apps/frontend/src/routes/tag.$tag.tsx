import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as z from "zod";

import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute("/tag/$tag")({
  component: RouteComponent,
  validateSearch: z.object({ page: z.number().positive().int().default(1) }),
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  const { tag } = Route.useParams();
  const searchParams = Route.useSearch();

  const { data, isPending, error } = useQuery<types.MultipleArticlesResponse>({
    queryFn: () => apiClient.articles.byTag({ tag, page: searchParams.page }),
    queryKey: ["article", "byTag", tag, { page: searchParams.page }],
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error.message}</div>;
  }

  return (
    <>
      <table>
        <thead>
          <tr>
            <td>ID</td>
            <td>Название</td>
            <td>Taglsit</td>
          </tr>
        </thead>
        <tbody>
          {!data?.articlesCount ? (
            <tr>
              <td colSpan={3}>Записей пока нет</td>
            </tr>
          ) : (
            data.articles.map(({ slug, title, tagList }) => (
              <tr>
                <td>{slug}</td>
                <td>{title}</td>
                <td>{tagList.join(", ")}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <section>
        {Array.from(
          { length: Math.ceil(data.articlesCount / 5) },
          (_value, index) => index + 1,
        ).map((value) => (
          <Link to="." key={value} search={{ page: value }}>
            {value}
          </Link>
        ))}
      </section>
    </>
  );
}
