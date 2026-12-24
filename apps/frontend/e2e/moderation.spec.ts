import { test, expect } from "@playwright/test";
import { registerUserViaAPI } from "./helpers/api";
import { generateUniqueUser } from "./helpers/auth";
import { API_BASE } from "./helpers/config";

test("draft review, account bans and public visibility", async ({ page, request }) => {
  const staffToken = process.env.E2E_MODERATOR_TOKEN;
  test.skip(!staffToken, "Requires a test moderator on the configured API");
  const author = generateUniqueUser();
  const authorToken = await registerUserViaAPI(request, author);
  const headers = { Authorization: "Bearer " + authorToken };
  const title = "Review " + author.username;
  const article = {
    title,
    description: "Review workflow",
    body: "## First draft",
    tagList: ["review"],
  };
  const draft = await request.post(API_BASE + "/articles", { headers, data: { article } });
  expect(draft.ok()).toBeTruthy();
  const slug = (await draft.json()).article.slug;
  const path = API_BASE + "/articles/" + slug;
  expect((await request.get(path)).status()).toBe(404);
  expect(
    (
      await request.patch(path + "/moderation", {
        headers,
        data: { article: { isPublished: true } },
      })
    ).status(),
  ).toBe(403);
  const publicArticles = async () =>
    (
      await (
        await request.get(API_BASE + "/articles", { params: { author: author.username } })
      ).json()
    ).articlesCount;
  expect(await publicArticles()).toBe(0);
  await page.addInitScript((token) => localStorage.setItem("jwtToken", token), staffToken!);
  await page.goto("/moderation?slug=" + encodeURIComponent(slug));
  await expect(page.getByRole("heading", { name: "First draft" })).toBeVisible();
  await page.getByRole("button", { name: "Approve article" }).click();
  await expect(page.getByRole("button", { name: "Return to draft" })).toBeVisible();
  expect(await publicArticles()).toBe(1);

  const reader = {
    ...author,
    username: author.username + "-reader",
    email: "reader-" + author.email,
  };
  const readerToken = await registerUserViaAPI(request, reader);
  const commentUrl = path + "/comments";
  const comment = await request.post(commentUrl, {
    headers: { Authorization: "Bearer " + readerToken },
    data: { comment: { body: "Ready to publish" } },
  });
  expect(comment.ok()).toBeTruthy();
  const comments = async () => (await (await request.get(commentUrl)).json()).comments;
  const email = page.getByLabel("User email");
  await email.fill(reader.email);
  await page.getByRole("button", { name: "Ban user", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("is banned");
  expect(await comments()).toHaveLength(0);
  await page.getByRole("button", { name: "Unban user" }).click();
  await expect(page.getByRole("status")).toContainText("is unbanned");
  expect(await comments()).toHaveLength(1);
  await email.fill(author.email);
  await page.getByRole("button", { name: "Ban user", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("is banned");
  expect(await publicArticles()).toBe(0);
  expect((await request.get(path)).status()).toBe(404);
  expect((await request.get(API_BASE + "/user", { headers })).status()).toBe(403);
  await page.getByRole("button", { name: "Unban user" }).click();
  await expect(page.getByRole("status")).toContainText("is unbanned");
  expect(await publicArticles()).toBe(1);
  await page.getByRole("button", { name: "Return to draft" }).click();
  await expect(page.getByRole("button", { name: "Approve article" })).toBeVisible();
  expect(await publicArticles()).toBe(0);
});
