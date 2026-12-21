import type { ComponentPropsWithoutRef, ReactElement } from "react";
import { Button } from "../button";

export interface FormProps extends ComponentPropsWithoutRef<"form"> {
  header?: ReactElement;
  footer?: ReactElement;
}

function DefaultFooter() {
  return (
    <section>
      <Button kind="primary" filled type="submit">
        Submit
      </Button>
    </section>
  );
}

export default function Form({ header, footer, children, ...props }: FormProps) {
  return (
    <form {...props}>
      {header}
      <section>{children}</section>
      {footer ?? <DefaultFooter />}
    </form>
  );
}
