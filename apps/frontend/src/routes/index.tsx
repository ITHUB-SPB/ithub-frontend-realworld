import { createFileRoute, redirect, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "#/auth";
import apiClient from "#/api/client";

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

function Home() {
  const auth = useAuth();
  const navigate = useNavigate();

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
        {auth.user?.username && (
          <Link to="/profile/$username" params={{ username: auth.user?.username }}>
            {auth.user?.username}
          </Link>
        )}

        <Link to="/settings">settings</Link>
        <Link to="/editor">new article</Link>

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

      <Banner heading="Realworld">
        <p>A place to share your knowledge.</p>
      </Banner>

      {tagsPending ? (
        <div className="p-8">
          <p>Загрузка...</p>
        </div>
      ) : (
        <div className="">
          {tagsData?.tags?.map((tag) => (
            <Link to="/tag/$tag" params={{ tag }}>
              {tag}
            </Link>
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
              <td>Actions</td>
            </tr>
          </thead>
          <tbody>
            {!articlesData.articles?.length ? (
              <tr>
                <td colSpan={3}>Записей пока нет</td>
              </tr>
            ) : (
              articlesData.articles.map(({ slug, title, author }) => (
                <tr>
                  <td>{slug}</td>
                  <td>{title}</td>
                  <td>
                    {author.username === auth.user?.username && (
                      <Link to="/editor/$slug" params={{ slug }}>
                        edit
                      </Link>
                    )}
                  </td>
                </tr>
              ))
            )}
          </div>
          <div className="col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
