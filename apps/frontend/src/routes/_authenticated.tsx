import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context, location }) => {
    if (context.sessionError) throw context.sessionError;

    if (!context.session) {
      const { pathname } = location;
      throw redirect({
        to: "/login",
        search: {
          redirect: pathname === "/editor" || pathname === "/settings" ? pathname : undefined,
        },
        replace: true,
      });
    }

    return { session: context.session };
  },
  component: Outlet,
});
