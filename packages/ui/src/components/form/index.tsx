import { type PropsWithChildren, type ReactElement } from "react";
import { Button } from "../button";

import classes from "./form.module.css";

export interface FormProps extends PropsWithChildren<{
    header?: React.ReactElement;
    footer?: React.ReactElement;
    onSubmit?: (
        event: Parameters<
            NonNullable<React.ComponentProps<"form">["onSubmit"]>
        >[0],
    ) => void;
}> {}

function DefaultFooter() {
    return (
        <section>
            <Button kind="primary" type="submit">
                Submit
            </Button>
        </section>
    );
}

export default function Form({
    header = <></>,
    footer,
    children,
    onSubmit,
}: FormProps) {
    return (
        <form className={classes.form} onSubmit={onSubmit}>
            {header}
            <section>{children}</section>
            {footer ?? <DefaultFooter />}
        </form>
    );
}
