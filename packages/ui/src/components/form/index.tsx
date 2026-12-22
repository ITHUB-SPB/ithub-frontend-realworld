import { type PropsWithChildren } from "react";
import { Button } from "../button";

export interface FormProps extends PropsWithChildren<{
  header?: React.ReactElement;
  footer?: React.ReactElement;
}> {}

function DefaultFooter() {
  return (
    <section>
      <Button kind="primary" filled type="submit">
        Submit
      </Button>
    </section>
  );
}

export default function Form({ header = <></>, footer, children }: FormProps) {
  return (
    <form>
      {header}
      <section>{children}</section>
      {footer ?? <DefaultFooter />}
    </form>
  );
}
