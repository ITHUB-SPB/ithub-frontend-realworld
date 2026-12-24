import type { APIRequestContext } from "@playwright/test";
import { API_BASE } from "./config";

/** Publish fixtures through the real review workflow when testing a moderated server. */
export async function publishFixture(request: APIRequestContext, slug: string) {
  const token = process.env.E2E_MODERATOR_TOKEN;
  if (!token) return;
  const response = await request.patch(
    API_BASE + "/articles/" + encodeURIComponent(slug) + "/moderation",
    {
      headers: { Authorization: "Bearer " + token },
      data: { article: { isPublished: true } },
    },
  );
  if (!response.ok()) throw new Error("Could not publish test article (" + response.status() + ")");
}
