import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import Markdown from "react-markdown";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Pagination } from "@repo/ui";
import api, { PAGE_SIZE } from "../api/client";
import { canModerate, requireUser } from "../auth";
import { pageSearch, pageHref } from "../components/feed";
import { Errors } from "../components/forms";

export const Route = createFileRoute("/moderation")({
  validateSearch: pageSearch.extend({ slug: z.string().optional() }),
  beforeLoad: ({ context }) => {
    const { user } = requireUser({ context });
    if (!canModerate(user)) throw redirect({ to: "/" });
    return { user };
  },
  component: Moderation,
});
function Moderation() {
  const { user } = Route.useRouteContext(),
    { slug, page = 1 } = Route.useSearch();
  const token = user.token,
    cache = useQueryClient(),
    navigate = Route.useNavigate();
  const [lookup, setLookup] = useState(slug ?? ""),
    [email, setEmail] = useState("");
  const queue = useQuery({
    queryKey: ["drafts", page, token],
    queryFn: () => api.moderation.drafts(page, token),
  });
  const review = useQuery({
    queryKey: ["review", slug, token],
    queryFn: () => api.moderation.review(slug!, token),
    enabled: !!slug,
  });
  const publish = useMutation({
    mutationFn: ({ slug, status }: { slug: string; status: boolean }) =>
      api.moderation.publish(slug, status, token),
    onSuccess: async (result) => {
      cache.setQueryData(["review", result.article.slug, token], result);
      await cache.invalidateQueries();
    },
  });
  const ban = useMutation({
    mutationFn: ({ ban, email }: { ban: boolean; email: string }) =>
      api.moderation.ban(email.trim(), ban, token),
    onSuccess: () => cache.invalidateQueries(),
  });
  return (
    <div className="container page moderation-page">
      <h1>Moderation</h1>
      <section>
        <h2>Drafts awaiting review</h2>
        <Errors error={queue.error} />
        {queue.data?.articlesCount === 0 && <p>No drafts awaiting review.</p>}
        <ul>
          {queue.data?.articles.map((a) => (
            <li key={a.slug}>
              <a href={"/moderation?slug=" + encodeURIComponent(a.slug)}>{a.title}</a> ·{" "}
              {a.author.username}
            </li>
          ))}
        </ul>
        <Pagination
          page={page}
          pages={Math.ceil((queue.data?.articlesCount ?? 0) / PAGE_SIZE)}
          href={(n) => pageHref("/moderation", n)}
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: { slug: lookup.trim() } });
          }}
        >
          <label>
            Article slug
            <input
              className="form-control"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              required
            />
          </label>
          <Button kind="secondary" type="submit">
            Review article
          </Button>
        </form>
        <Errors error={review.error ?? publish.error} />
        {review.data && (
          <article>
            <h3>{review.data.article.title}</h3>
            <p>
              {review.data.article.author.username} ·{" "}
              {review.data.article.isPublished ? "Published" : "Draft"}
            </p>
            <Markdown>{review.data.article.body}</Markdown>
            <Button
              kind="primary"
              filled
              disabled={publish.isPending}
              onClick={() =>
                publish.mutate({
                  slug: review.data.article.slug,
                  status: !review.data.article.isPublished,
                })
              }
            >
              {review.data.article.isPublished ? "Return to draft" : "Approve article"}
            </Button>
          </article>
        )}
      </section>
      <section>
        <h2>Account access</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
            ban.mutate({ email, ban: button?.value !== "unban" });
          }}
        >
          <label>
            User email
            <input
              className="form-control"
              type="email"
              required
              value={email}
              onChange={(e) => {
                ban.reset();
                setEmail(e.target.value);
              }}
            />
          </label>
          <div>
            <Button kind="danger" type="submit" value="ban" disabled={ban.isPending}>
              Ban user
            </Button>{" "}
            <Button kind="secondary" type="submit" value="unban" disabled={ban.isPending}>
              Unban user
            </Button>
          </div>
        </form>
        <Errors error={ban.error} />
        {ban.isSuccess && (
          <p role="status">
            {ban.variables.email} is {ban.variables.ban ? "banned" : "unbanned"}.
          </p>
        )}
      </section>
    </div>
  );
}
