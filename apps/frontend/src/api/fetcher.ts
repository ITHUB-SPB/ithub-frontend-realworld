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
  method: "get" | "post";
  body?: string | URLSearchParams;
  searchParams?: SearchParams;
};

export default async <ResultType = void>({
  path,
  headers = { },
  method,
  body,
  searchParams = {},
}: FetcherOptions): Promise<ResultType> => {
<<<<<<< HEAD
  const url = new URL(`/api${path}`, baseUrl);
  for (const [param, value] of Object.entries(searchParams)) {
    url.searchParams.append(param, String(value));
=======
  try {
    const url = new URL(`/api${path}`, baseUrl);

    for (const [param, value] of Object.entries(searchParams)) {
      url.searchParams.append(param, String(value));
    }

    const requestInit = {
      credentials: "include",
      method,
      headers,
    } as RequestInit;

    if (body) {
      Object.assign(requestInit, { body });
    }

    const response = await fetch(url.toString(), requestInit);

    if (!response.ok) {
      throw new Error("Сетевая ошибка");
    }

    return await response.json();
  } catch (error) {
    console.error(error);
    throw error;
>>>>>>> 7411f1cf8b00978a7aa6d6b40d422f46ff19b2e1
  }

  const headersMerged = {
    "Content-Type": "application/json",
    ...headers,
  }

  const response = await fetch(url, {
    credentials: "include",
    method,
    headers: headersMerged,
    body,
  });

  if (!response.ok) {
    throw new Error(`Ошибка запроса: ${response.status} ${response.statusText}`);
  }

  if (response.status === 204) {
    return undefined as ResultType;
  }

  return (await response.json()) as ResultType;
};
