import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Button, Input, Typography } from "@repo/ui";
import type { User } from "@repo/contract";
import apiClient from "#/api/client";
import { canChangeBan, canModerate } from "#/moderation";
import { pageSearch } from "#/components/article-feed";
import { ArticleList, ArticlePagination } from "#/components/article-list";
import { FormErrors } from "#/components/form-layout";

export const Route = createFileRoute("/moderation")({
  validateSearch: pageSearch,
  beforeLoad: async ({ context }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
    const user =
      context.user ?? (await apiClient.auth.me({ accessToken: context.accessToken })).user;
    if (!canModerate(user.role)) throw redirect({ to: "/" });
    return { moderator: user };
  },
  component: ModerationPage,
});

function ModerationPage() {
  const { moderator } = Route.useRouteContext();
  const page = Route.useSearch().page ?? 1;
  const drafts = useQuery({
    queryKey: ["articles", "moderation", moderator.token, page],
    queryFn: () => apiClient.moderation.drafts(page, moderator.token),
  });

  return (
    <div className="container page moderation-page">
      <Typography variant="h1" text="Moderation" />
      <section>
        <Typography variant="h2" text="Article drafts" />
        {drafts.isPending && <p role="status">Loading drafts...</p>}
        <FormErrors messages={[drafts.error?.message]} />
        {drafts.data && (
          <>
            {drafts.data.articles.length ? (
              <ArticleList articles={drafts.data.articles} />
            ) : (
              <p>No drafts awaiting moderation.</p>
            )}
            <ArticlePagination
              count={drafts.data.articlesCount}
              page={page}
              href={(number) => "/moderation" + (number > 1 ? "?page=" + number : "")}
            />
          </>
        )}
      </section>
      <ModerationUsers moderator={moderator} />
    </div>
  );
}

function ModerationUsers({ moderator }: { moderator: User }) {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const usersKey = ["moderation", "users", moderator.token];
  const users = useQuery({
    queryKey: usersKey,
    queryFn: () => apiClient.moderation.users(moderator.token),
  });
  const ban = useMutation({
    mutationFn: ({ email, isBanned }: { email: string; isBanned: boolean }) =>
      apiClient.moderation.setBan(email, isBanned, moderator.token),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: usersKey }),
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["article"] }),
        queryClient.invalidateQueries({ queryKey: ["comments"] }),
        queryClient.invalidateQueries({ queryKey: ["tags"] }),
      ]),
  });

  const query = search.trim().toLowerCase();
  const matches = users.data?.users.filter(
    ({ username, email }) =>
      username.toLowerCase().includes(query) || email.toLowerCase().includes(query),
  );

  return (
    <section>
      <Typography variant="h2" text="Users" />
      {users.isPending && <p role="status">Loading users...</p>}
      <FormErrors messages={[users.error?.message, ban.error?.message]} />
      {users.data && (
        <>
          <Input
            className="form-control"
            aria-label="Search users"
            placeholder="Search users by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {matches?.length ? (
            <div className="moderation-table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((member) => (
                    <tr key={member.email}>
                      <td>{member.username}</td>
                      <td>{member.email}</td>
                      <td>{member.role}</td>
                      <td>{member.is_banned ? "Banned" : "Active"}</td>
                      <td>
                        {canChangeBan(moderator, member) && (
                          <Button
                            kind={member.is_banned ? "primary" : "danger"}
                            size="sm"
                            disabled={ban.isPending}
                            aria-label={(member.is_banned ? "Unban " : "Ban ") + member.username}
                            onClick={() =>
                              ban.mutate({ email: member.email, isBanned: !member.is_banned })
                            }
                          >
                            {member.is_banned ? "Unban" : "Ban"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No users match the search.</p>
          )}
        </>
      )}
    </section>
  );
}
