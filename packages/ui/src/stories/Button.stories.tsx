import { fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "../components/button";
const meta = preview.meta({
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  args: { kind: "primary", children: "Save", onClick: fn() },
});
export const Primary = meta.story({ args: { filled: true } });
export const Outlined = meta.story();
export const Large = meta.story({ args: { size: "lg", filled: true } });
export const Danger = meta.story({ args: { kind: "danger", children: "Delete" } });
export const Disabled = meta.story({ args: { disabled: true } });
