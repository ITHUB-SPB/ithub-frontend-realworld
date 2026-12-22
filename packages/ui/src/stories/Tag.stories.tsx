import preview from "../../.storybook/preview";
import { TagList, tagClassName } from "../components/tag";

const meta = preview.meta({
  title: "UI/Tags",
  component: TagList,
  tags: ["autodocs"],
});

export const ArticleTags = meta.story({
  args: { tags: ["realworld", "javascript"] },
});

export const PopularTags = meta.story({
  args: {
    children: (
      <li>
        <a href="/tag/javascript" className={tagClassName}>
          javascript
        </a>
      </li>
    ),
  },
});
