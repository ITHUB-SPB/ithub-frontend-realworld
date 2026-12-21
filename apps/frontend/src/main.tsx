import ReactDOM from "react-dom/client";
import { useState, useEffect } from "react";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { User } from "@repo/contract";
import { routeTree } from "./routeTree.gen";
import apiClient from "#/api/client";
import { ApiError } from "#/api/fetcher";
import type { AuthState } from "./routes/__root";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const storageKey = "jwtToken";

type Session = {
  accessToken: string | null;
  user: User | null;
  authState: AuthState;
};

const signedOut: Session = { accessToken: null, user: null, authState: "unauthenticated" };

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
  context: {
    ...signedOut,
    queryClient,
    apiClient,
    setSession: () => {},
    retrySession: () => {},
  },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

declare global {
  interface Window {
    __conduit_debug__?: {
      getToken: () => string | null;
      getAuthState: () => AuthState;
      getCurrentUser: () => (User & { image: string | null; bio: string | null }) | null;
    };
  }
}

function App() {
  const [session, updateSession] = useState<Session>(() => {
    const token = localStorage.getItem(storageKey);
    return token ? { accessToken: token, user: null, authState: "loading" } : signedOut;
  });
  const { accessToken, user, authState } = session;

  function setSession(user: User | null) {
    if (user) {
      localStorage.setItem(storageKey, user.token);
      updateSession({ accessToken: user.token, user, authState: "authenticated" });
    } else {
      localStorage.removeItem(storageKey);
      updateSession(signedOut);
    }
  }

  function retrySession() {
    updateSession((current) => ({ ...current, authState: "loading" }));
  }

  useEffect(() => {
    if (authState !== "loading" || !accessToken) return;
    let active = true;

    apiClient.auth
      .me({ accessToken })
      .then((result) => {
        const currentUser = User.parse(result.user);
        if (active) setSession({ ...currentUser, token: accessToken });
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status >= 400 && error.status < 500)
          setSession(null);
        else updateSession({ accessToken, user: null, authState: "unavailable" });
      });

    return () => {
      active = false;
    };
  }, [accessToken, authState]);

  useEffect(() => {
    window.__conduit_debug__ = {
      getToken: () => accessToken,
      getAuthState: () => authState,
      getCurrentUser: () => user && { ...user, bio: user.bio ?? null, image: user.image ?? null },
    };
    void router.invalidate();
  }, [accessToken, user, authState]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} context={{ ...session, setSession, retrySession }} />
    </QueryClientProvider>
  );
}

const rootElement = document.getElementById("app")!;
if (!rootElement.innerHTML) ReactDOM.createRoot(rootElement).render(<App />);
