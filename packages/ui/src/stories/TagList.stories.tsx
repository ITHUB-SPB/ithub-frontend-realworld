import preview from "../../.storybook/preview";

import Tag from "../components/tag";
import TagList from "../components/tagList";

const meta = preview.meta({
  title: "UI/TagList",
  component: TagList,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    children: { control: false },
    ariaLabel: { control: "text" },
  },
  args: {
    ariaLabel: "Article tags",
  },
  render: (props) => (
    <TagList {...props}>
      <Tag label="realworld" variant="outline" />
      <Tag label="implementation" variant="outline" />
      <Tag label="react" variant="outline" />
    </TagList>
  ),
});

export const Default = meta.story();

export const PopularTags = meta.story({
  args: {
    ariaLabel: "Popular tags",
  },
  render: (props) => (
    <TagList {...props}>
      <Tag label="programming" href="/tag/programming" />
      <Tag label="javascript" href="/tag/javascript" />
      <Tag label="react" href="/tag/react" />
      <Tag label="node" href="/tag/node" />
      <Tag label="vue" href="/tag/vue" />
    </TagList>
  ),
});
