export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type FetcherOptions = {
  path: string;
  token?: string | null;
  method?: "get" | "post" | "put" | "patch" | "delete";
  body?: object;
  searchParams?: Record<string, string | number>;
};

type ErrorBody = {
  detail?: string | { msg: string }[];
  errors?: Record<string, string[]>;
};

const baseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default async function fetcher<ResultType = void>({
  path,
  token,
  method = "get",
  body,
  searchParams = {},
}: FetcherOptions): Promise<ResultType> {
  const url = new URL("/api" + path, baseUrl);

  for (const [param, value] of Object.entries(searchParams)) {
    url.searchParams.set(param, String(value));
  }

  const headers: Record<string, string> = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = "application/json";

  const response = await fetch(url, {
    method: method.toUpperCase(),
    headers,
    credentials: "include",
    body: body && JSON.stringify(body),
  });

  if (!response.ok) {
    const data: ErrorBody | null = await response.json().catch(() => null);
    const detail = data?.detail;
    const message =
      typeof detail === "string" ? detail : detail?.map((error) => error.msg).join(" ");
    const errors = Object.entries(data?.errors ?? {}).map(([field, messages]) =>
      [field, ...messages].join(" "),
    );
    throw new ApiError(
      response.status,
      message || errors.join(". ") || "Request failed (" + response.status + ")",
    );
  }

  const text = await response.text();
  if (!text && (response.status === 204 || method === "delete")) return undefined as ResultType;
  return JSON.parse(text) as ResultType;
}
