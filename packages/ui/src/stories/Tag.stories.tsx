import { fn } from "storybook/test";
import preview from "../../.storybook/preview";

import Tag from "../components/tag";
import TagList from "../components/tagList";

const meta = preview.meta({
  title: "UI/Tag",
  component: Tag,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    variant: {
      control: "select",
      options: ["default", "outline"],
    },
    href: { control: "text" },
    onRemove: { control: false },
    icon: { control: false },
  },
  args: {
    label: "programming",
    variant: "default",
  },
});

export const Default = meta.story();

export const Outline = meta.story({
  args: {
    label: "realworld",
    variant: "outline",
  },
});

export const Link = meta.story({
  args: {
    label: "javascript",
    href: "/tag/javascript",
  },
});

export const Removable = meta.story({
  args: {
    label: "react",
    onRemove: fn(),
  },
});

export const MultipleTags = meta.story({
  render: () => (
    <TagList>
      <Tag label="realworld" variant="outline" />
      <Tag label="implementation" variant="outline" />
      <Tag label="react" variant="outline" />
    </TagList>
  ),
});
