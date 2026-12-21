import type { ReactNode } from "react";
import { Typography } from "@repo/ui";

export function FormLayout({
  page,
  title,
  children,
}: {
  page: "auth" | "settings" | "editor";
  title: string;
  children: ReactNode;
}) {
  const column = page === "editor" ? "col-md-10 offset-md-1" : "col-md-6 offset-md-3";

  return (
    <div className={page + "-page"}>
      <div className="container page">
        <div className="row">
          <div className={"col-xs-12 " + column}>
            <div className="text-xs-center">
              <Typography variant="h1" text={title} />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FormErrors({ messages }: { messages: (string | undefined)[] }) {
  const errors = [...new Set(messages.filter(Boolean))];

  return (
    errors.length > 0 && (
      <ul className="error-messages" role="alert">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    )
  );
}
