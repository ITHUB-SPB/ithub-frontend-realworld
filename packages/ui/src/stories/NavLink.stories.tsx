import preview from "../../.storybook/preview";
import { NavLink } from "../components/nav";

const meta = preview.meta({
  component: NavLink,
  title: "UI/NavLink",
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
});

export const Basic = meta.story({
  args: {
    href: "/",
    label: "Home",
  },
});

export const Active = meta.story({
  args: {
    href: "/",
    label: "Home",
    isActive: true,
  },
});

export const CustomLabel = meta.story({
  args: {
    href: "/settings",
    label: (
      <>
        <i className="ion-gear-a"></i> &nbsp;Settings
      </>
    ),
  },
});
