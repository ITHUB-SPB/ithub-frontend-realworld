import preview from "../../.storybook/preview";
import Typography from "../components/typography";

const meta = preview.meta({
  title: "UI/Typography",
  component: Typography,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  args: {
    text: "This is text",
  },
});

export const Heading1 = meta.story({
  args: {
    variant: "h1",
  },
});

export const Heading2 = meta.story({
  args: {
    variant: "h2",
  },
});

export const Regular = meta.story({
  args: {
    variant: "regular",
  },
});

export const RegularBold = meta.story({
  args: {
    variant: "regular-bold",
  },
});

export const RegularGray = meta.story({
  args: {
    variant: "regular-gray",
  },
});
