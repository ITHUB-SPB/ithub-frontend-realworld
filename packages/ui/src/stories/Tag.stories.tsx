import preview from "../../.storybook/preview";
import { Tag, TagList } from "../components/tag";

const meta = preview.meta({
  title: "UI/Tag",
  component: Tag,
  tags: ["autodocs"],
  args: {
    label: "realworld",
  },
});

export const Outlined = meta.story({
  args: {
    outline: true,
  },
});

export const Link = meta.story({
  args: {
    href: "/tag/realworld",
  },
});

export const List = meta.story({
  render: (props) => (
    <TagList>
      <Tag {...props} />
      <Tag label="react" href="/tag/react" />
      <Tag label="webdev" href="/tag/webdev" />
    </TagList>
  ),
  args: {
    href: "/tag/realworld",
  },
});
