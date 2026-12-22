import { fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "../components/button";

const meta = preview.meta({
  title: "UI/Button",
  component: Button,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { onClick: fn(), children: "Button", kind: "primary" },
});

export const Primary = meta.story({ args: { filled: true } });

export const PrimaryLarge = meta.story({ args: { filled: true, size: "lg" } });

export const Outlined = meta.story();

export const OutlinedLarge = meta.story({ args: { size: "lg" } });

export const Danger = meta.story({ args: { kind: "danger", children: "Delete Article" } });

export const Disabled = meta.story({ args: { disabled: true, filled: true } });
