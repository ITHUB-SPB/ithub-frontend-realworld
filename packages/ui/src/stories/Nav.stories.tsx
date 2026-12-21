import preview from "../../.storybook/preview";
import Navbar, { NavItem } from "../components/nav";

const meta = preview.meta({
  component: Navbar,
  title: "UI/Navbar",
  tags: ["autodocs"],
});

export const Guest = meta.story({
  args: {
    user: null,
    activeHref: "/",
  },
});

export const User = meta.story({
  args: {
    user: {
      username: "John Doe",
      image: "/avatars/john-avatar.jpg",
    },
    activeHref: "/settings",
  },
});

export const UserDefault = meta.story({
  args: {
    user: {
      username: "John Doe",
    },
  },
});

export const Moderator = meta.story({
  args: {
    user: { username: "Jane Doe" },
    activeHref: "/moderation",
    children: <NavItem href="/moderation" label="Moderation" isActive />,
  },
});
