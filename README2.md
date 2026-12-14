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

**3 день**

Сделали страницу для создания статьи editor.ts

```
function Editor() {
  const { accessToken } = Route.useRouteContext();
  const [tagsInput, setTagsInput] = useState("");

  const { register, formState, handleSubmit, reset } = useForm({
    resolver: zodResolver(types.NewArticle),
    defaultValues: { title: "", description: "", body: "", tagList: [] },
  });

    const { data: tagsData, error: tagsError, isPending: tagsIsPending } = useQuery<types.TagsResponse>({
      queryFn: apiClient.tags.all,
      queryKey: ['tag', 'all'] 
    })

    console.log(tagsData)
  

  const { error, isPending, data, mutate } = useMutation<
    types.SingleArticleResponse,
    Error,
    types.NewArticle
  >({
    mutationFn: (article) =>
      apiClient.articles.create({ article, accessToken: accessToken ?? "" }),
    onSuccess: () => {
      reset();
      setTagsInput("");
    },
  });

  const onSubmit = handleSubmit((article) => {
    const tagList = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    mutate({ ...article, tagList });
  });

  if (isPending) {
    return <p>Публикация...</p>;
  }

  return (
    <div className="editor-page">
      <h1>New Article</h1>

      {error ? <p className="error-messages">Ошибка: {error.message}</p> : null}
      {data ? <p>Статья создана: {data.article.title}</p> : null}

      <form onSubmit={onSubmit}>
        <fieldset>
          <fieldset className="form-group">
            <input
              className="form-control form-control-lg"
              type="text"
              placeholder="Article Title"
              {...register("title")}
            />
            <p>{formState.errors.title?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="What's this article about?"
              {...register("description")}
            />
            <p>{formState.errors.description?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <textarea
              className="form-control"
              rows={8}
              placeholder="Write your article (in markdown)"
              {...register("body")}
            />
            <p>{formState.errors.body?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="Enter tags"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
            />
          </fieldset>

          <button className="btn btn-lg pull-xs-right btn-primary" type="submit">
            Publish Article
          </button>
        </fieldset>
      </form>
    </div>
  );
}
```

Сделали страницу профиля

```
function Profile() {
  const { username } = Route.useParams();
  const { accessToken } = Route.useRouteContext();

  const profileQuery = useQuery({
    queryKey: ["profile", username, accessToken],
    queryFn: () => apiClient.profiles.get({ username, accessToken }),
  });

  if (profileQuery.isPending) {
    return <p>Загрузка...</p>;
  }

  if (profileQuery.error) {
    return <p>Ошибка: {profileQuery.error.message}</p>;
  }

  const profile = profileQuery.data.profile;

  return (
    <div className="profile-page">
      <div className="user-info">
        {profile.image ? (
          <img className="user-img" src={profile.image} alt={profile.username} />
        ) : null}

        <h4>{profile.username}</h4>
        <p>{profile.bio}</p>
      </div>
    </div>
  );
}
```

Logout и настройка профиля

```

    reset({
      username: userQuery.data.user.username,
      email: userQuery.data.user.email,
      bio: userQuery.data.user.bio ?? "",
      image: userQuery.data.user.image ?? "",
    });
  }, [userQuery.data, reset]);

  const updateMutation = useMutation<
    types.UserResponse,
    Error,
    types.UpdateUser
  >({
    mutationFn: (user) =>
      apiClient.auth.update({ user, accessToken: accessToken ?? "" }),
    onSuccess: (result) => {
      reset({
        username: result.user.username,
        email: result.user.email,
        bio: result.user.bio ?? "",
        image: result.user.image ?? "",
      });
    },
  });

  const handleLogout = () => {
    setAccessToken(null);
    navigate({ to: "/login" });
  };

  if (userQuery.isPending) {
    return <p>Загрузка...</p>;
  }

  if (userQuery.error) {
    return <p>Ошибка: {userQuery.error.message}</p>;
  }

  return (
    <div className="settings-page">
      <h1>Your Settings</h1>

      {updateMutation.error ? (
        <p className="error-messages">Ошибка: {updateMutation.error.message}</p>
      ) : null}
      {updateMutation.isSuccess ? <p>Настройки сохранены</p> : null}

      <form onSubmit={handleSubmit((user) => updateMutation.mutate(user))}>
        <fieldset>
          <fieldset className="form-group">
            <input
              className="form-control"
              type="text"
              placeholder="URL of profile picture"
              {...register("image")}
            />
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control form-control-lg"
              type="text"
              placeholder="Your Name"
              {...register("username")}
            />
            <p>{formState.errors.username?.message}</p>
          </fieldset>

          <fieldset className="form-group">
            <textarea
              className="form-control form-control-lg"
              rows={8}
              placeholder="Short bio about you"
              {...register("bio")}
            />
          </fieldset>

          <fieldset className="form-group">
            <input
              className="form-control form-control-lg"
              type="email"
              placeholder="Email"
              {...register("email")}
            />
            <p>{formState.errors.email?.message}</p>
          </fieldset>

          <button
            className="btn btn-lg btn-primary pull-xs-right"
            type="submit"
            disabled={updateMutation.isPending}
          >
            Update Settings
          </button>
        </fieldset>
      </form>

      <hr />

      <button className="btn btn-outline-danger" type="button" onClick={handleLogout}>
        выйти из аккаунта
      </button>
    </div>
  );
```

***4 день***

Доработали API для получения статей, добавили пагинацию, получение персональной ленты и отдельной статьи по slug.
```ts
const allArticlesFn = async ({ page }: { page: number }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {} as const,
    method: "get",
    searchParams: { offset: 20 * (page - 1) }
  });
};

const feedFn = async ({ page, token }: { page: number, token: string }) => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles/feed",
    headers: {
      "Authorization": `Bearer ${token}`
    } as const,
    method: "get",
    searchParams: { offset: 20 * (page - 1) }
  });
};

const articleBySlugFn = async ({ slug }: { slug: string }) => {
  return fetcher<types.SingleArticleResponse>({
    path: `/articles/${slug}`,
    headers: {} as const,
    method: "get",
  });
};
```

Сделали страницу просмотра отдельной статьи article.$slug.tsx. Настроили загрузку данных через loader и вывод заголовка, описания и текста статьи.

```ts
export const Route = createFileRoute('/article/$slug')({
  loader: async ({ context, params }) => {
    return await context.queryClient.query({
      queryFn: () => context.apiClient.articles.one({ slug: params.slug }),
      queryKey: ['article', 'one', params.slug]
    })
  },
  component: ArticleDetails,
})

function ArticleDetails() {
  const data = Route.useLoaderData()

  return (
    <main>
      <h2>{data?.article.title}</h2>
      <p>{data?.article.description}</p>
      <p>{data?.article.body}</p>
    </main>
  )
}
```

