import type { PropsWithChildren } from "react";
import Typography from "../typography";
import "./banner.css";
export default function Banner({ heading, children }: PropsWithChildren<{ heading: string }>) {
  return (
    <div className="banner">
      <div className="container">
        <Typography variant="h1" text={heading} />
        {children}
      </div>
    </div>
  );
}
