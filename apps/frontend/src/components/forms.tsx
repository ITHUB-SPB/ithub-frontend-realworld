import type { PropsWithChildren } from "react";
export function FormPage({
  kind,
  title,
  children,
}: PropsWithChildren<{ kind: string; title: string }>) {
  return (
    <div className={kind + "-page"}>
      <div className="container page">
        <div className="row">
          <div
            className={
              "col-xs-12 " + (kind === "editor" ? "col-md-10 offset-md-1" : "col-md-6 offset-md-3")
            }
          >
            <h1 className="text-xs-center">{title}</h1>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
export function Errors({
  error,
  fields = {},
}: {
  error?: Error | null;
  fields?: Record<string, unknown>;
}) {
  const messages = Object.entries(fields).flatMap(([field, value]) =>
    value && typeof value === "object" && "message" in value
      ? [field + " " + String(value.message)]
      : [],
  );
  if (error) messages.push(...error.message.split("\n"));
  if (!messages.length) return null;
  return (
    <ul className="error-messages" role="alert">
      {messages.map((msg, i) => (
        <li key={i}>{msg}</li>
      ))}
    </ul>
  );
}
