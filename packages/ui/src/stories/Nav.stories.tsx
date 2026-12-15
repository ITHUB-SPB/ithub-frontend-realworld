import preview from "../../.storybook/preview";
import Navbar, { NavItem } from "../components/nav";

const meta = preview.meta({
  component: NavItem,
  title: "UI/NavItem",
  tags: ["autodocs"],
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
        <i className="ion-gear-a"></i>&nbsp;Settings{" "}
      </>
    ),
    isActive: true,
  },
});
