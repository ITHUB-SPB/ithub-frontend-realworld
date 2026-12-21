import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  useLocation,
} from "@tanstack/react-router";
import { Button, Footer, Navbar, NavItem } from "@repo/ui";

import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";

import type { User } from "@repo/contract";
import apiClient from "../api/client";
import { canModerate } from "#/moderation";
import globalCss from "../styles.css?url";

export type AuthState = "authenticated" | "unauthenticated" | "unavailable" | "loading";

type UserContext = {
  accessToken: string | null;
  user: User | null;
  authState: AuthState;
  setSession: (user: User | null) => void;
  retrySession: () => void;
};

type ProviderContext = {
  queryClient: QueryClient;
  apiClient: typeof apiClient;
};

export const Route = createRootRouteWithContext<UserContext & ProviderContext>()({
  component: RootComponent,
  head: () => ({
    links: [
      {
        rel: "stylesheet",
        href: globalCss,
      },
      {
        rel: "stylesheet",
        href: "https://cdnjs.cloudflare.com/ajax/libs/ionicons/2.0.1/css/ionicons.min.css",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css?family=Source+Sans+Pro:300,400,600,700|Lora:400,700",
      },
    ],
  }),
});

function RootComponent() {
  const { user, authState, retrySession } = Route.useRouteContext();
  const pathname = useLocation({ select: (location) => location.pathname });
  const activeHref = pathname.startsWith("/editor/")
    ? "/editor"
    : pathname.replace(/(\/profile\/[^/]+)\/(?:favorites|drafts)\/?$/, "$1");

  return (
    <>
      <HeadContent />
      <Navbar user={user} activeHref={activeHref}>
        {canModerate(user?.role) && (
          <NavItem href="/moderation" label="Moderation" isActive={activeHref === "/moderation"} />
        )}
      </Navbar>
      {authState === "loading" && (
        <p className="container" role="status">
          Connecting to your account…
        </p>
      )}
      {authState === "unavailable" && (
        <p className="container" role="status">
          Connecting to your account failed.{" "}
          <Button kind="secondary" size="sm" onClick={retrySession}>
            Retry
          </Button>
        </p>
      )}
      <main className="site-content">
        <Outlet />
      </main>
      <Footer />
      <TanStackDevtools
        config={{
          position: "bottom-right",
        }}
        plugins={[
          {
            name: "TanStack Router",
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </>
  );
}
