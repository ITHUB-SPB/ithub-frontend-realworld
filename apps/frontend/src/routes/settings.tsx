import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/settings')({
    beforeLoad: ({ context }) => {
        if (!context.accessToken) {
            throw redirect({ to: '/' })
        }
    },
  component: Settings,
})

function Settings() {
    const { setAccessToken } = Route.useRouteContext()
    const navigate = Route.useNavigate()

    const handleLogout = () => {
        setAccessToken(null)
        navigate({ to: '/login' })
    }
  return <button onClick={handleLogout}>Logout</button>
}
