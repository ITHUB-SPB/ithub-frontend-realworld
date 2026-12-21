import type { APIRequestContext } from "@playwright/test";
import { API_BASE, MODERATION_TEST_ACCOUNT } from "./config";

export interface UserCredentials {
  email: string;
  password: string;
  username: string;
}

export async function registerUserViaAPI(
  request: APIRequestContext,
  user: UserCredentials,
): Promise<string> {
  const response = await request.post(`${API_BASE}/users`, {
    data: {
      user: {
        username: user.username,
        email: user.email,
        password: user.password,
      },
    },
  });
  if (!response.ok()) {
    throw new Error(`Failed to register user: ${response.status()}`);
  }
  const data = await response.json();
  return data.user.token;
}

export async function loginUserViaAPI(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const response = await request.post(`${API_BASE}/users/login`, {
    data: {
      user: {
        email,
        password,
      },
    },
  });
  if (!response.ok()) {
    throw new Error(`Failed to login: ${response.status()}`);
  }
  const data = await response.json();
  return data.user.token;
}

let moderatorToken: Promise<string> | undefined;

export async function approveArticleFixture(
  request: APIRequestContext,
  slug: string,
): Promise<boolean> {
  if (!MODERATION_TEST_ACCOUNT) return false;

  moderatorToken ??= loginUserViaAPI(
    request,
    MODERATION_TEST_ACCOUNT.email,
    MODERATION_TEST_ACCOUNT.password,
  );
  const response = await request.patch(
    `${API_BASE}/articles/${encodeURIComponent(slug)}/moderation`,
    {
      headers: { Authorization: `Bearer ${await moderatorToken}` },
      data: { article: { isPublished: true } },
    },
  );
  if (!response.ok()) throw new Error(`Failed to approve article fixture: ${response.status()}`);
  return true;
}

export async function createArticleViaAPI(
  request: APIRequestContext,
  token: string,
  article: { title: string; description: string; body: string; tagList?: string[] },
): Promise<string> {
  const response = await request.post(`${API_BASE}/articles`, {
    headers: {
      Authorization: `Token ${token}`,
    },
    data: {
      article: {
        title: article.title,
        description: article.description,
        body: article.body,
        tagList: article.tagList || [],
      },
    },
  });
  if (!response.ok()) {
    throw new Error(`Failed to create article: ${response.status()}`);
  }
  const data = await response.json();
  const slug = data.article.slug as string;
  await approveArticleFixture(request, slug);
  return slug;
}

export async function updateUserViaAPI(
  request: APIRequestContext,
  token: string,
  updates: { image?: string; bio?: string; username?: string; email?: string },
): Promise<void> {
  const response = await request.put(`${API_BASE}/user`, {
    headers: {
      Authorization: `Token ${token}`,
    },
    data: {
      user: updates,
    },
  });
  if (!response.ok()) {
    throw new Error(`Failed to update user: ${response.status()}`);
  }
}

export async function createManyArticles(
  request: APIRequestContext,
  token: string,
  count: number,
  tag: string = "paginationtest",
): Promise<string[]> {
  const slugs: string[] = [];
  const uniqueId = `${Date.now()}${Math.random().toString(36).substring(2, 8)}`;
  for (let i = 0; i < count; i++) {
    const slug = await createArticleViaAPI(request, token, {
      title: `Test Article ${uniqueId} Number ${i}`,
      description: `Description for test article ${i}`,
      body: `Body content for test article ${i}. Created with ID ${uniqueId}.`,
      tagList: [tag],
    });
    slugs.push(slug);
    // Small pause between articles to avoid rate limits
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return slugs;
}
