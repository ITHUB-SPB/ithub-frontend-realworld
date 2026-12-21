# ![RealWorld Example App](logo.png)

FastAPI codebase containing real world examples (CRUD, auth, advanced patterns, etc) that adheres to the [RealWorld](https://github.com/gothinkster/realworld-example-apps) spec and API.

## Usage

### PostgreSQL

This project use **PostgreSQL** as main database provider. You can run it easily via `docker-compose up -d`.

Two databases will spin up, one for normal development and one dedicated for integrations tests.

### Run app

```sh
uv sync # install dependencies
uv venv # active virtualenv
cp .env.example .env # access for above container
uv run alembic upgrade head # alembic migration
uv run app/seed.py # fake data with faker
uv run uvicorn app.main:app --reload # run uvicorn
```

And that's all, go to <http://localhost:8000/api> to view the Open API documentation

## Модерация в RealWorld

Запусти бэкенд из корня проекта через `docker compose up -d --build`.
Зарегистрируй обычную учётную запись в приложении и выполни в PowerShell:

```powershell
docker compose exec backend uv run python -m app.set_role "EMAIL_УЧЁТНОЙ_ЗАПИСИ" moderator
```

Обнови сайт. В шапке появится `Moderation`. Доступные роли — `author`, `moderator` и `superadmin`.
Автор видит свои черновики во вкладке `My Drafts` профиля. Утверждение на странице статьи открывает доступ к ней в ленте.
При установке миграции уже опубликованные статьи сохраняют свой статус.

Для локальных E2E-тестов укажи `API_BASE=http://127.0.0.1:8000/api`,
`MODERATION_TEST_EMAIL` и `MODERATION_TEST_PASSWORD` тестового модератора.
С этими переменными тесты утверждают статьи, которые создают для проверки публичной ленты.
