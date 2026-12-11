import { forwardRef } from "react";
import {
  createFileRoute,
  createLink,
  redirect,
  Link,
  type LinkComponent,
} from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import z from "zod";

import apiClient from "#/api/client";
// import useQuery from "#/hooks/use-query";

import * as types from "@repo/contract";

const homeSearchSchema = z.object({
  feed: z.literal("folowing").optional(),
  page: z.number().positive().int().default(0),
});

export const Route = createFileRoute("/")({
  validateSearch: homeSearchSchema,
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
  const { user } = Route.useRouteContext();
  // const q = Route.useSearch();

  // const {
  //   data: articlesData,
  //   error: articleError,
  //   isPending: articlesPending,
  // } = useQuery<types.MultipleArticlesResponse>({
  //   queryFn: apiClient.articles.all,
  //   queryKey: ["article", "all"],
  // });

  // const {
  //   data: tagsData,
  //   error: tagsError,
  //   isPending: tagsPending,
  // } = useQuery<types.TagsResponse>({
  //   queryFn: apiClient.tags.all,
  //   queryKey: ["tags", "all"],
  // });
  const { data, error, isPending } = useQuery<types.MultipleArticlesResponse>({
    queryFn: apiClient.articles.all,
    queryKey: ["article", "all"], // TODO: не забыть об изменяемых параметрах типа фильтров и пагинаций
  });

  // const [search, setSearch] = useState<string | null>(q.username ?? null)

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
        <span>{user?.username}</span>
      </nav>

      <h1 className="text-4xl font-bold">FastAPI Integration</h1>

      {isPending ? (
        <div className="p-8">
          <h1 className="text-4xl font-bold">FastAPI Integration</h1>
          <p>Загрузка...</p>
        </div>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <td>ID</td>
                <td>Название</td>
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
                  <tr>
                    <td>{slug}</td>
                    <td>{title}</td>
                  </tr>
                  // </RecordLink>
                ))
              )}
            </tbody>
          </table>
          <section>
            {Array
            .from({ lenght: Math.ceil(data.articlesCount / 20) },
              (_value, index) => index + 1)
            .map(value => <Link to="." key={index + 1} search={{ page: value}}{value}>
              </Link>
            )}
          </section>
        </>
      )}
    </div>
  );
}
