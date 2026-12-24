import {
  Outlet,
  createRootRouteWithContext,
  Link,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { Navbar, Footer } from "@repo/ui";
import { restoreSession, canModerate } from "../auth";
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: restoreSession,
  component: Layout,
  notFoundComponent: () => (
    <div className="container page">
      <h1>Page not found</h1>
      <Link to="/">Home</Link>
    </div>
  ),
});
function Layout() {
  const { user, authState } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  return (
    <>
      <Navbar user={user} pathname={pathname} moderator={canModerate(user)} />
      {authState === "unavailable" && (
        <div className="container" role="status">
          Connecting to your account… <button onClick={() => router.invalidate()}>Retry</button>
        </div>
      )}
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
