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

import * as types from "#/types";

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
  validateSearch: (search: Record<string, unknown>): types.UserSearch => ({
    username: (search?.username as string) || undefined,
  }),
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

  // const {
  //   data: records,
  //   isLoading,
  //   error,
  // } = useQuery<types.RecordItem[], types.RecordQueryParams>({
  //   initialData: [],
  //   queryFn: apiClient.records.all,
  //   queryParams: {
  //     accessToken,
  //     authorId: username,
  //   },
  // });

  const { data, error, isPending } = useQuery<types.ArticleAll>({
    queryFn: apiClient.articles.all,
    queryKey: ["article", "all"],
  });

  // const [search, setSearch] = useState<string | null>(q.username ?? null)

  // useEffect(() => {
  //   loadRecords()
  // }, [search])

  if (error) {
    return (
      <div className="p-8">
        <h1 className="text-4xl font-bold">FastAPI Integration</h1>
        <p>Ошибка: {error.message} </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <nav>
        <span>{username}</span>
      </nav>

      <h1 className="text-4xl font-bold">FastAPI Integration</h1>

      {/* <input
        className="border"
        type="text"
        name="search"
        placeholder='Поиск...'
        value={search ?? ""}
        onChange={e => setSearch(e.target.value)}
      /> */}

      {isPending ? (
        <div className="p-8">
          <h1 className="text-4xl font-bold">FastAPI Integration</h1>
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
            {!data.articles?.length ? (
              <tr>
                <td colSpan={3}>Записей пока нет</td>
              </tr>
            ) : (
              data.articles.map(({ slug, title }) => (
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
