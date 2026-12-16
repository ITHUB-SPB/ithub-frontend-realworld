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
        size: "md",
    },
});

export const Default = meta.story();

export const Large = meta.story({
    args: {
        size: "lg",
        placeholder: "Large input",
    },
});

export const Password = meta.story({
    args: {
        type: "password",
        placeholder: "Password",
    },
});

export const Disabled = meta.story({
    args: {
        disabled: true,
        placeholder: "Disabled input",
    },
});
