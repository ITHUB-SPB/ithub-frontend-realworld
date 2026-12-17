import preview from "../../.storybook/preview";
import { Tags } from "../components/tag";

const meta = preview.meta({
  title: "UI/Tags",
  component: Tags,
  tags: ["autodocs"],
});

export const Primary = meta.story({
  args: {
    tagList: ["real", "world"],
  },
});
