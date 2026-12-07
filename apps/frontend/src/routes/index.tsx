import { forwardRef } from "react";
import {
  createFileRoute,
  createLink,
  redirect,
  type LinkComponent,
} from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import apiClient from "#/api/client";
// import useQuery from "#/hooks/use-query";

import * as types from "@repo/contract";

export const Route = createFileRoute("/")({
  // beforeLoad: async ({ context }) => {
  //   if (!context.accessToken) {
  //     throw redirect({ to: "/login" });
  //   }

  //   if (!context.username) {
  //     try {
  //       const { username } = await apiClient.auth.me({ accessToken: context.accessToken });
  //       return { ...context, username };
  //     } catch {
  //       context.setAccessToken(null);
  //       throw redirect({ to: "/login" });
  //     }
  //   }
  // },
  // validateSearch: (search: Record<string, unknown>): types.UserSearch => ({
  //   username: (search?.username as string) || undefined,
  // }),
  component: Home,
});

// TODO: добавлять фильтрацию в адрес

interface BaseRecordLinkProps extends React.TableHTMLAttributes<HTMLTableRowElement> {}

const BaseRecordLink = forwardRef<HTMLTableRowElement, BaseRecordLinkProps>(
  (props, ref) => {
    return <tr ref={ref} {...props}></tr>;
  },
);

const CreatedRecordLink = createLink(BaseRecordLink);

const RecordLink: LinkComponent<typeof BaseRecordLink> = (props) => {
  // @ts-expect-error // TODO: narrow children types
  return <CreatedRecordLink {...props} style={{ cursor: "pointer" }} />;
};

function Home() {
  const { accessToken, username } = Route.useRouteContext();
  const q = Route.useSearch();

  const {
    data: articlesData,
    error: articleError,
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
    queryKey: ["tags", "all"],
  });

  // const [search, setSearch] = useState<string | null>(q.username ?? null)

  // useEffect(() => {
  //   loadRecords()
  // }, [search])

  if (articleError || tagsError) {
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
        <span>{username}</span>
      </nav>

      <h1 className="text-4xl font-bold">FastAPI Integration</h1>

      {tagsPending ? (
        <div className="p-8">
          <p>Загрузка...</p>
        </div>
      ) : (
        <div>
          {tagsData?.tags?.map((tag) => (
            <a href="a" key={tag}>
              <td>{tag}</td>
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
              <td>№</td>
              <td>Название</td>
              {/* <td>Пользователь</td> */}
            </tr>
          </thead>
          <tbody>
            {!articlesData.articles?.length ? (
              <tr>
                <td colSpan={3}>Записей пока нет</td>
              </tr>
            ) : (
              articlesData.articles.map(({ slug, title }) => (
                // <RecordLink to="/records/$id" params={{ id }} key={id}>
                <>
                  <tr>
                    <td>{slug}</td>
                    <td>{title}</td>
                  </tr>
                </>
                // </RecordLink>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
