import preview from "../../.storybook/preview";

import Form, { type FormProps } from "../components/form";
import Input from "../components/input";
import Typography from "../components/typography";

const meta = preview.meta({
  title: "UI/Form",
  component: Form,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  args: {},
  render: (props: FormProps) => {
    return (
      <Form {...props} header={<Typography variant="h2" text="Sign In" />}>
        <Input placeholder="Login" />
        <Input placeholder="Password" type="password" />
      </Form>
    );
  },
});

export const Primary = meta.story();
