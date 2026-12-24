from pydantic import Field

from app.schemas.base import BaseModel
from app.schemas.profiles import Profile


class NewArticle(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    body: str = Field(min_length=1)
    tag_list: list[str]


class NewArticleRequest(BaseModel):
    article: NewArticle


class Publication(BaseModel):
    is_published: bool


class ModerateArticleRequest(BaseModel):
    article: Publication


class UpdateArticle(BaseModel):
    tag_list: list[str] | None = None
    title: str | None = None
    description: str | None = None
    body: str | None = None


class UpdateArticleRequest(BaseModel):
    article: UpdateArticle


class Article(BaseModel):
    is_published: bool
    title: str
    slug: str
    description: str
    body: str
    created_at: str
    updated_at: str
    tag_list: list[str]
    author: Profile
    favorited: bool
    favorites_count: int


class SingleArticleResponse(BaseModel):
    article: Article


class MultipleArticlesResponse(BaseModel):
    articles: list[Article]
    articles_count: int
