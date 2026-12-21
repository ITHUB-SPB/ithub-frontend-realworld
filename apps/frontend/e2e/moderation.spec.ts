import { expect, test } from "@playwright/test";
import { createArticleViaAPI, registerUserViaAPI } from "./helpers/api";
import { generateUniqueUser, login } from "./helpers/auth";
import { API_BASE, MODERATION_TEST_ACCOUNT } from "./helpers/config";

test.describe("Moderation", () => {
  test.skip(!MODERATION_TEST_ACCOUNT, "Requires a moderator account and a test API");

  test("approves a draft from the moderation page", async ({ page, request }) => {
    const author = generateUniqueUser();
    const token = await registerUserViaAPI(request, author);
    const articleTitle = "Draft by " + author.username;

    await login(page, author.email, author.password);
    await page.goto("/editor");
    await page.getByPlaceholder("Article Title").fill(articleTitle);
    await page.getByPlaceholder("What's this article about?").fill("Awaiting review");
    await page.getByPlaceholder("Write your article (in markdown)").fill("## A new draft");
    await page.getByRole("button", { name: "Publish Article" }).click();
    await expect(page.getByText("Awaiting moderation")).toBeVisible();

    const articlePath = new URL(page.url()).pathname.replace("/article/", "/articles/");
    expect((await request.get(API_BASE + articlePath)).status()).toBe(404);
    expect(
      (
        await request.patch(API_BASE + articlePath + "/moderation", {
          headers: { Authorization: "Bearer " + token },
          data: { article: { isPublished: true } },
        })
      ).status(),
    ).toBe(403);
    await expect(page.getByRole("link", { name: "Moderation" })).toHaveCount(0);

    await page.goto(`/profile/${author.username}/drafts`);
    await expect(page.getByRole("heading", { name: articleTitle })).toBeVisible();

    const moderator = MODERATION_TEST_ACCOUNT!;
    await login(page, moderator.email, moderator.password);
    await page.getByRole("link", { name: "Moderation" }).click();
    await page.getByRole("heading", { name: articleTitle }).click();
    await page.getByRole("button", { name: "Approve Article" }).click();
    await expect(page.getByRole("button", { name: "Approve Article" })).toHaveCount(0);
    expect((await request.get(API_BASE + articlePath)).status()).toBe(200);
  });

  test("bans and unbans an author from the users list", async ({ page, request }) => {
    const author = generateUniqueUser();
    const reader = generateUniqueUser();
    const authorToken = await registerUserViaAPI(request, author);
    const readerToken = await registerUserViaAPI(request, reader);
    const article = await createArticleViaAPI(request, authorToken, {
      title: "Article by " + author.username,
      description: "Public article",
      body: "Article body",
    });
    const discussion = await createArticleViaAPI(request, readerToken, {
      title: "Discussion by " + reader.username,
      description: "Public discussion",
      body: "Comment here",
    });
    const commentsPath = `${API_BASE}/articles/${discussion}/comments`;
    const comment = await request.post(commentsPath, {
      headers: { Authorization: "Bearer " + authorToken },
      data: { comment: { body: "A comment by the author" } },
    });
    expect(comment.ok()).toBe(true);

    const moderator = MODERATION_TEST_ACCOUNT!;
    await login(page, moderator.email, moderator.password);
    await page.getByRole("link", { name: "Moderation" }).click();
    await page.getByRole("textbox", { name: "Search users" }).fill(author.email);
    await page.getByRole("button", { name: "Ban " + author.username, exact: true }).click();
    const unban = page.getByRole("button", { name: "Unban " + author.username, exact: true });
    await expect(unban).toBeVisible();

    expect((await request.get(`${API_BASE}/articles/${article}`)).status()).toBe(404);
    expect(
      (
        await request
          .get(`${API_BASE}/articles?author=${author.username}`)
          .then((res) => res.json())
      ).articlesCount,
    ).toBe(0);
    expect((await request.get(commentsPath).then((res) => res.json())).comments).toHaveLength(0);
    expect(
      (
        await request.get(`${API_BASE}/user`, {
          headers: { Authorization: "Bearer " + authorToken },
        })
      ).status(),
    ).toBe(403);

    await unban.click();
    await expect(
      page.getByRole("button", { name: "Ban " + author.username, exact: true }),
    ).toBeVisible();
    expect((await request.get(`${API_BASE}/articles/${article}`)).status()).toBe(200);
    expect((await request.get(commentsPath).then((res) => res.json())).comments).toHaveLength(1);
  });
});
