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
  argTypes: {},
  args: {
    onClick: fn(),
    kind: "primary",
    children: "Publish Article",
  },
});

export const Primary = meta.story({
  args: {
    filled: true,
  },
});

export const PrimaryLarge = meta.story({
  args: {
    filled: true,
    size: "lg",
  },
});

export const Outlined = meta.story({
  args: {
    size: "sm",
    children: "Favorite Article",
    icon: <i className="ion-heart" aria-hidden="true"></i>,
  },
});

export const Danger = meta.story({
  args: {
    kind: "danger",
    children: "Delete Article",
  },
});

export const Disabled = meta.story({
  args: {
    filled: true,
    disabled: true,
  },
});
