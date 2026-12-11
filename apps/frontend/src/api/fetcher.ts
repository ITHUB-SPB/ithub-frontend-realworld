const baseUrl = "http://127.0.0.1:8000";

type ContentType = "x-www-form-urlencoded" | "json";

type Headers = {
  Authorization?: `Bearer ${string}`;
  "Content-Type"?: `application/${ContentType}`;
};

type SearchParams = Record<string, string | number>;

type FetcherOptions = {
  path: `/${string}`;
  headers: Headers;
  method: "get" | "post" | "put" | "delete";
  body?: string | URLSearchParams;
  searchParams?: SearchParams;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export default async <ResultType = void>({
  path,
  headers,
  method,
  body,
  searchParams = {},
}: FetcherOptions): Promise<ResultType> => {
  const url = new URL(`/api${path}`, baseUrl);

  for (const [param, value] of Object.entries(searchParams)) {
    url.searchParams.append(param, String(value));
  }

  const response = await fetch(url, { credentials: "include", method, headers, body });

  if (!response.ok) {
    const data: { detail?: unknown } | null = await response.json().catch(() => null);
    const detail = data?.detail;
    const message = Array.isArray(detail) ? detail[0]?.msg : detail;
    throw new ApiError(
      response.status,
      typeof message === "string" && message ? message : `Ошибка запроса (${response.status})`,
    );
  }

  return response.json();
};
