import classes from "./banner.module.css";
import Typography from "../typography";
import type { PropsWithChildren } from "react";

type BannerProps = PropsWithChildren<{
  heading: string;
}>;

export default function Banner({ heading }: BannerProps) {
  return (
    <div className={classes.banner}>
      <div className="conteiner">
        <Typography variant="h1" text={heading} />
      </div>
    </div>
  );
}
