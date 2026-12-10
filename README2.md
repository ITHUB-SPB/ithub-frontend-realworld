**Первый день**

Мы настроили Docker, и подключили библиотеку tanstack. 
```
DB_RO_HOST: database
```

```
npm i @tanstack/react-query --workspace @repo/frontend
```

Далее обработали клиентский запрос, и обернули все в провайдеры для работы с кэшем и маршрутизации
```tsx
const rootElement = document.getElementById('root')!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} context={{ accessToken, username }} />
      </QueryClientProvider>
    </StrictMode>
  );
}
```

Настроили маршруты приложения и проверку на права доступов
```ts 
if (!context.accessToken) {
    throw redirect({ to: '/login' });
}
...
try {
    const user = await api.auth.getMe({ accessToken: context.accessToken });
    return { ...context, username: user.username };
} catch (error) {
    throw redirect({ to: '/login' });
}
```

Типизировали пару элементов и поставили обработку состояний 
```tsx 
const { data, isPending, isError } = useQuery({
    queryKey: ['articles'],
    queryFn: () => api.articles.allArticles(),
  });

  if (isPending) return <div>Загрузка...</div>;
  if (isError) return <div>Произошла ошибка при загрузке</div>;

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>Заголовок</th>
            <th>Автор</th>
            <th>Дата создания</th>
          </tr>
        </thead>
        <tbody>
          {data?.records.map((record) => (
            <tr key={record.id}>
              <td>{record.title}</td>
              <td>{record.author.username}</td>
              <td>{new Date(record.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
```

**Второй день**

Мы создали страницы регистра и логина
```
const registerFn = async ({
  email,
  username,
  password,
}: types.NewUser) => {
  const headers = {
    "Content-Type": "application/json",
  } as const;

  return fetcher<types.UserResponse>({
    path: "/auth",
    headers,
    body: JSON.stringify({
      email,
      username,
      password,
    }),
    method: "post",
  });
};
```

```
function Login() {
  const { formState, register, handleSubmit } = useForm({
    resolver: zodResolver(types.LoginUser),
  });

  const setAccessToken = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<
    types.UserResponse,
    types.HTTPValidationError,
    types.LoginUser
  >({
    mutationFn: apiClient.auth.login,
    onSuccess: (result) => {
      setAccessToken(result.user.token);
      navigate({ to: "/" });
    },
  });

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form method="post" onSubmit={handleSubmit((data) => mutate(data))}>
      {error ? (
        <p>Ошибка: {error.detail?.at(0)?.msg ?? "Неизвестная ошибка"}</p>
      ) : null}
      <input type="email" placeholder="Почта" {...register("email")} />
      <p>{formState.errors.email?.message}</p>
      <input type="password" placeholder="Пароль" {...register("password")} />
      <button type="submit">Войти</button>
    </form>
  );
}
```
