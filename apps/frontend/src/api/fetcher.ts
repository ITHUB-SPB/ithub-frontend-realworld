const baseUrl = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(
  /\/$/,
  "",
);

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string | null;
  body?: unknown;
  params?: Record<string, string | number | undefined>;
};
function errorMessage(data: {
  errors?: Record<string, string[]>;
  detail?: string | { msg: string }[];
  message?: string | string[];
}) {
  if (data.errors)
    return Object.entries(data.errors)
      .flatMap(([field, messages]) =>
        (Array.isArray(messages) ? messages : [messages]).map((msg) => field + " " + msg),
      )
      .join("\n");
  if (Array.isArray(data.detail)) return data.detail.map((item) => item.msg).join("\n");
  if (Array.isArray(data.message)) return data.message.join("\n");
  return data.detail || data.message;
}
export default async function request<T = void>(
  path: string,
  { method = "GET", token, params, body }: Options = {},
): Promise<T> {
  const url = new URL(baseUrl + path, window.location.origin);
  for (const [key, value] of Object.entries(params || {}))
    if (value !== undefined) url.searchParams.set(key, String(value));
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Unable to connect to the server. Please try again.");
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      (data && errorMessage(data)) || `Request failed (${response.status})`,
    );
  }
  const raw = await response.text();
  if (!raw && (method === "DELETE" || method === "PATCH" || response.status === 204))
    return undefined as T;
  return JSON.parse(raw) as T;
}
