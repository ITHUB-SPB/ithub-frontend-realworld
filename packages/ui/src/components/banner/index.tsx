import type { PropsWithChildren } from "react";
import cn from "classnames";
import classes from "./banner.module.css";
import Typography from "../typography";

type BannerProps = PropsWithChildren<{
  /** Заголовок баннера */
  heading: string;
  variant?: "home" | "article";
}>;

export default function Banner({ heading, variant = "home", children }: BannerProps) {
  return (
    <div className={cn("banner", classes.banner, classes[variant])}>
      <div className="container">
        <Typography variant="h1" text={heading} />
        {children}
      </div>
    </div>
  );
}
