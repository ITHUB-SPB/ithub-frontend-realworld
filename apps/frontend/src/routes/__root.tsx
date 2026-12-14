import { Outlet, createRootRouteWithContext, HeadContent } from "@tanstack/react-router";

import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";

import type { User } from "@repo/contract";
import apiClient from "../api/client";
import "../styles.css";
import picoCss from "../styles/pico.classless.css?url";

type UserContext = {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  user: User | null;
  setUser: (user: User | null) => void;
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
  return (
    <>
      <HeadContent />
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
