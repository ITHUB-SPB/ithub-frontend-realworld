import { createFileRoute, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "#/api/client";
import * as types from "@repo/contract";

export const Route = createFileRoute('/articale/$slug')({
  component: ArticleDetail,
})

function ArticleDetail() {
    const { slug } = Route.useParams()
    const { accessToken } = Route.useRouteContext()
    const queryClient = useQueryClient()

      const { data, error, isPending } = useQuery<types.SingleArticleResponse>({
         queryFn:() => apiClient.articles.one({ slug }),
         queryKey: ['article', 'one', slug ] 
       })

      const favorite = useMutation({
        mutationFn: () => apiClient.articles.favorite(slug, data?.article.favorited ?? false, accessToken!),
        onSuccess: (response) => {
          queryClient.setQueryData(['article', 'one', slug], response)
          queryClient.invalidateQueries({ queryKey: ['profile-favorites'] })
          queryClient.invalidateQueries({ queryKey: ['profile-articles'] })
        },
      })

      if (isPending) return 'Loading...'
      if (error || !data) return <p>Ошибка: {error?.message ?? "Статья не найдена"}</p>

      const article = data.article
  
    return (
      <main>
        <h2>{article.title}</h2>
        <p>{article.description}</p>
        <p>{article.body}</p>
        {accessToken ? (
          <button disabled={favorite.isPending} onClick={() => favorite.mutate()}>
            {article.favorited ? "Remove from favorites" : "Add to favorites"} ({article.favoritesCount})
          </button>
        ) : <Link to="/login">Sign in to favorite</Link>}
        {favorite.error && <p>Ошибка: {favorite.error.message}</p>}
      </main>
    )
}
