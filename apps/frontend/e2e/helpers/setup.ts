import type { Page, Browser, APIRequestContext } from "@playwright/test";
import { register, generateUniqueUser } from "./auth";
import { createManyArticles as createManyArticlesViaAPI } from "./api";
import { createArticle } from "./articles";
import { EXTERNAL_API } from "./config";

export interface UserCredentials {
  username: string;
  email: string;
  password: string;
}

/**
 * Create a user in an isolated browser context (when no external API is available)
 * or via API (default).
 */
export async function createUserInIsolation(
  browser: Browser,
  user?: UserCredentials,
): Promise<UserCredentials> {
  const u = user || generateUniqueUser();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await register(page, u.username, u.email, u.password);
  await ctx.close();
  return u;
}

/**
 * Create many articles for pagination tests.
 * Uses the external API when available (fast), falls back to form submissions.
 */
export async function createManyArticles(
  page: Page,
  count: number,
  tag: string = "paginationtest",
  request?: APIRequestContext,
  token?: string,
): Promise<void> {
  if (EXTERNAL_API && request && token) {
    await createManyArticlesViaAPI(request, token, count, tag);
  } else {
    // Form-based: fill out the editor for each article
    const uniqueId = `${Date.now()}${Math.random().toString(36).substring(2, 8)}`;
    for (let i = 0; i < count; i++) {
      await createArticle(page, {
        title: `Test Article ${uniqueId} Number ${i}`,
        description: `Description for test article ${i}`,
        body: `Body content for test article ${i}. Created with ID ${uniqueId}.`,
        tags: [tag],
      });
    }
  }
}
