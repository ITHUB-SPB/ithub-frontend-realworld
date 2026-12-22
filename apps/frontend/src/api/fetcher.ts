type FetcherOptions = {
  path: `/${string}`;
  method: "get" | "post" | "put" | "delete";
  token?: string | null;
  body?: object;
  searchParams?: Record<string, string | number>;
  baseUrl?: string;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export default async function fetcher<ResultType = void>({
  path,
  method,
  token,
  body,
  searchParams = {},
  baseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
}: FetcherOptions): Promise<ResultType> {
  const url = new URL(`/api${path}`, baseUrl);
  for (const [key, value] of Object.entries(searchParams)) {
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const detail = data?.detail;
    const message = typeof detail === "string" ? detail : detail?.[0]?.msg;
    throw new ApiError(response.status, message || `Request failed (${response.status})`);
  }

  const content = await response.text();
  return content ? JSON.parse(content) : (undefined as ResultType);
}
