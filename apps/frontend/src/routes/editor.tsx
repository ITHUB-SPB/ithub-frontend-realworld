import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "../auth";
import { Editor } from "../components/editor";
export const Route = createFileRoute("/editor")({
  beforeLoad: requireUser,
  component: () => <Editor token={Route.useRouteContext().user.token} />,
});
