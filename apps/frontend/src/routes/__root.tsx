import { Outlet, createRootRouteWithContext, HeadContent, Link } from "@tanstack/react-router";

import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";

import "../styles.css";
import picoCss from "../styles/pico.classless.css?url";
import type { Auth } from "#/auth";

export const Route = createRootRouteWithContext<{ auth: Auth }>()({
  beforeLoad: async ({ context }) => {
    try {
      return { session: await context.auth.getSession(), sessionError: null };
    } catch (sessionError) {
      return { session: null, sessionError };
    }
  },
  component: RootComponent,
  head: () => ({
    links: [
      {
        rel: "stylesheet",
        href: picoCss,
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
  const { session } = Route.useRouteContext();

  return (
    <>
      <HeadContent />
      <nav className="app-nav navbar" aria-label="Main">
        <Link to="/">Home</Link>
        {session ? (
          <>
            <Link to="/editor">New Article</Link>
            <Link to="/settings">Settings</Link>
            <Link to="/profile/$username" params={{ username: session.user.username }}>
              {session.user.username}
            </Link>
          </>
        ) : (
          <>
            <Link to="/login">Sign in</Link>
            <Link to="/register">Sign up</Link>
          </>
        )}
      </nav>
      <Outlet />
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
