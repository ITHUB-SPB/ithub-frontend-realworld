import type { ReactNode } from "react";
import { useEffect } from "react";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import type { User } from "@repo/contract";
import { Footer, Navbar } from "@repo/ui";
import { getCurrentUser } from "#/api/auth";
import { storageKey, userKey } from "#/auth";
import globalCss from "../styles.css?url";

declare global {
  interface Window {
    __conduit_debug__?: {
      getToken: () => string | null;
      getAuthState: () => "authenticated" | "unauthenticated" | "unavailable" | "loading";
      getCurrentUser: () => (User & { bio: string | null; image: string | null }) | null;
    };
  }
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: async ({ context }) => {
    const token = localStorage.getItem(storageKey);
    if (!token) return { user: null, accessToken: null, unavailable: false };

    try {
      const result = await context.queryClient.ensureQueryData({
        queryKey: userKey(token),
        queryFn: () => getCurrentUser({ data: token }),
        retry: false,
      });
      if (result) return { user: result.user, accessToken: token, unavailable: false };
      if (localStorage.getItem(storageKey) === token) localStorage.removeItem(storageKey);
      context.queryClient.removeQueries({ queryKey: userKey(token) });
      return { user: null, accessToken: null, unavailable: false };
    } catch {
      return { user: null, accessToken: null, unavailable: true };
    }
  },
  component: RootComponent,
  shellComponent: RootDocument,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Realworld" },
    ],
    links: [
      { rel: "stylesheet", href: globalCss },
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
  const { user, unavailable } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    window.__conduit_debug__ = {
      getToken: () => localStorage.getItem(storageKey),
      getAuthState: () =>
        unavailable ? "unavailable" : user ? "authenticated" : "unauthenticated",
      getCurrentUser: () => user && { ...user, bio: user.bio ?? null, image: user.image ?? null },
    };
  }, [user, unavailable]);

  return (
    <>
      <Navbar user={user} />
      <main>
        {unavailable && (
          <p className="container">
            Connecting to your account.{" "}
            <button onClick={() => router.invalidate()}>Reconnect</button>
          </p>
        )}
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
