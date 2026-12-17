import preview from "../../.storybook/preview";

import Input from "../components/input";

const meta = preview.meta({
  title: "UI/Input",
  component: Input,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  args: {
    placeholder: "This is text",
  },
});

export const TextInput = meta.story();
