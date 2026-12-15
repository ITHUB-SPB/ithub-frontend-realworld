import preview from "../../.storybook/preview";
import Navbar from "../components/nav";

const meta = preview.meta({
  component: Navbar,
  title: "UI/Navbar",
  tags: ["autodocs"],
});

export const Guest = meta.story({
  args: {
    user: null,
  },
});

export const User = meta.story({
  args: {
    user: {
      username: "John Persona",
      image: "/avatars/johnpersonaavatar.jpg",
    },
  },
});

export const UserDefault = meta.story({
  args: {
    user: {
      username: "John Persona",
    },
  },
});
