import { fn } from "storybook/test";
import preview from "../../.storybook/preview";

import Form from "../components/form";
import Input from "../components/input";
import Typography from "../components/typography";

import classes from "../components/form/form.module.css";

const meta = preview.meta({
    title: "UI/Form",
    component: Form,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        header: { control: false },
        footer: { control: false },
        children: { control: false },
        onSubmit: { control: false },
    },
    args: {
        onSubmit: fn(),
    },
    render: (props) => (
        <Form {...props} header={<Typography variant="h2" text="Sign in" />}>
            <fieldset className={classes.formGroup}>
                <Input size="lg" placeholder="Login" />
            </fieldset>

            <fieldset className={classes.formGroup}>
                <Input size="lg" placeholder="Password" type="password" />
            </fieldset>
        </Form>
    ),
});

export const Primary = meta.story();
