import { createFileRoute, redirect } from "@tanstack/react-router";
import { Editor } from "#/components/editor";

export const Route = createFileRoute("/editor")({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) throw redirect({ to: "/login" });
    return { accessToken: context.accessToken };
  },
  component: NewArticle,
});

function NewArticle() {
  const { accessToken } = Route.useRouteContext();
  return <Editor token={accessToken} />;
}
