import { forwardRef } from "react";
import { createFileRoute, createLink, redirect, useNavigate, type LinkComponent } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import apiClient from "#/api/client";
import { useAuth } from "#/auth";

import * as types from "@repo/contract";

export const Route = createFileRoute("/")({
  component: Home,
  beforeLoad: async ({ context }) => {
    const user = await context.auth.ensureUser();

    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

interface BaseRecordLinkProps extends React.TableHTMLAttributes<HTMLTableRowElement> {}

const BaseRecordLink = forwardRef<HTMLTableRowElement, BaseRecordLinkProps>((props, ref) => {
  return <tr ref={ref} {...props}></tr>;
});

const CreatedRecordLink = createLink(BaseRecordLink);

const RecordLink: LinkComponent<typeof BaseRecordLink> = (props) => {
  // @ts-expect-error // TODO: narrow children types
  return <CreatedRecordLink {...props} style={{ cursor: "pointer" }} />;
};

function Home() {
  const auth = useAuth();
  const navigate = useNavigate()
  const q = Route.useSearch();

  const {
    data: articlesData,
    error: articlesError,
    isPending: articlesPending,
  } = useQuery<types.MultipleArticlesResponse>({
    queryFn: apiClient.articles.all,
    queryKey: ["article", "all"],
  });

  const {
    data: tagsData,
    error: tagsError,
    isPending: tagsPending,
  } = useQuery<types.TagsResponse>({
    queryFn: apiClient.tags.all,
    queryKey: ["tag", "all"],
  });

  // const [search, setSearch] = useState<string | null>(q.username ?? null)

  if (articlesError || tagsError) {
    return (
      <div className="p-8">
        <h1 className="text-4xl font-bold">FastAPI Integration</h1>
        <p>Ошибка</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <nav>
        <span>{auth.user?.username}</span>

        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();

            auth.logout();
            navigate({ to: "/login" });
          }}
        >
          Logout
        </a>
      </nav>

      <h1 className="text-4xl font-bold">FastAPI Integration</h1>

      {tagsPending ? (
        <div className="p-8">
          <p>Загрузка...</p>
        </div>
      ) : (
        <div>
          {tagsData?.tags?.map((tag) => (
            <a href="#" key={tag}>
              {tag}
            </a>
          ))}
        </div>
      )}

      {articlesPending ? (
        <div className="p-8">
          <p>Загрузка...</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <td>ID</td>
              <td>Название</td>
            </tr>
          </thead>
          <tbody>
            {!articlesData.articles?.length ? (
              <tr>
                <td colSpan={3}>Записей пока нет</td>
              </tr>
            ) : (
              articlesData.articles.map(({ slug, title }) => (
                <tr>
                  <td>{slug}</td>
                  <td>{title}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
