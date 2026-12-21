import preview from "../../.storybook/preview";
import { PageLink } from "../components/pagination";

const meta = preview.meta({
  title: "UI/PageLink",
  component: PageLink,
  tags: ["autodocs"],
  args: {
    href: "/?page=2",
    children: 2,
  },
});

export const Default = meta.story();

export const Active = meta.story({
  args: {
    isActive: true,
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
  },
});
