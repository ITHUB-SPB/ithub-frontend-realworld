import { fn } from "storybook/test";

import preview from "../../.storybook/preview";
import { Button } from "../components/button";

const meta = preview.meta({
    title: "UI/Button",
    component: Button,
    parameters: {
        layout: "centered",
    },
    tags: ["autodocs"],
    argTypes: {
        children: {
            control: "text",
            description: "Текст кнопки",
        },
        kind: {
            control: "select",
            options: ["primary", "secondary", "danger"],
        },
        size: {
            control: "select",
            options: ["sm", "md", "lg"],
        },
        filled: {
            control: "boolean",
        },
        icon: {
            control: false,
        },
    },
    args: {
        onClick: fn(),
        children: "Button",
        size: "md",
        filled: true,
    },
});

export const Primary = meta.story({
    args: {
        kind: "primary",
    },
});

export const PrimaryLarge = meta.story({
    args: {
        kind: "primary",
        size: "lg",
    },
});

export const Outlined = meta.story({
    args: {
        kind: "primary",
        filled: false,
    },
});

export const OutlinedLarge = meta.story({
    args: {
        kind: "primary",
        filled: false,
        size: "lg",
    },
});

export const Secondary = meta.story({
    args: {
        kind: "secondary",
    },
});

export const SecondaryOutlined = meta.story({
    args: {
        kind: "secondary",
        filled: false,
    },
});

export const Danger = meta.story({
    args: {
        kind: "danger",
    },
});

export const Small = meta.story({
    args: {
        kind: "primary",
        size: "sm",
    },
});

export const Disabled = meta.story({
    args: {
        kind: "primary",
        disabled: true,
    },
});
