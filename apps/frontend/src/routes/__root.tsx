import { Outlet, createRootRouteWithContext, HeadContent, Link } from "@tanstack/react-router";

import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";

import type { User } from "@repo/contract";
import apiClient from '../api/client';
import "../styles.css";

type UserContext = {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  user: User | null;
  setUser: (user: User | null) => void;
};

type ProviderContext = {
  queryClient: QueryClient,
  apiClient: typeof apiClient
}

export const Route = createRootRouteWithContext<UserContext & ProviderContext>()({
  component: RootComponent,
  head: () => ({
    meta: [
      { title: "Realworld" },
      { name: "description", content: "Read and publish articles on Conduit." },
    ],
  }),
});

function RootComponent() {
  const { accessToken, user } = Route.useRouteContext();
  const navLink = { className: "nav-link", activeProps: { className: "active" } };

  return (
    <>
      <HeadContent />
      <nav className="navbar navbar-light" aria-label="Main navigation">
        <div className="container navbar-inner">
          <Link className="navbar-brand" to="/">conduit</Link>
          <ul className="nav navbar-nav">
            <li className="nav-item">
              <Link {...navLink} to="/" activeOptions={{ exact: true, includeSearch: false }}>Home</Link>
            </li>
            {accessToken ? (
              <>
                <li className="nav-item"><Link {...navLink} to="/editor">New Article</Link></li>
                <li className="nav-item"><Link {...navLink} to="/settings">Settings</Link></li>
                {user && (
                  <li className="nav-item">
                    <Link {...navLink} to="/profile/$username" params={{ username: user.username }}>
                      <img className="user-pic" src={user.image || "/default-avatar.svg"} alt="" />
                      {user.username}
                    </Link>
                  </li>
                )}
              </>
            ) : (
              <>
                <li className="nav-item"><Link {...navLink} to="/login">Sign in</Link></li>
                <li className="nav-item"><Link {...navLink} to="/register">Sign up</Link></li>
              </>
            )}
          </ul>
        </div>
      </nav>
      <Outlet />
      <TanStackDevtools
        config={{
          position: "bottom-right",
          triggerHidden: true,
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
