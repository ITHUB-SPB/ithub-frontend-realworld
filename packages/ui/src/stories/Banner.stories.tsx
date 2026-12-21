import preview from "../../.storybook/preview";
import BannerComponent from "../components/banner";
import { Button } from "../components/button";

const meta = preview.meta({
  component: BannerComponent,
  title: "UI/Banner",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
});

export const Home = meta.story({
  args: {
    heading: "Realworld",
    children: <p>A place to share your knowledge.</p>,
  },
});

export const Article = meta.story({
  args: {
    heading: "How to build webapps that scale",
    variant: "article",
    children: (
      <div>
        <p>
          <a href="/profile/john-doe">John Doe</a> · January 20
        </p>
        <Button kind="secondary" size="sm">
          Follow John Doe
        </Button>{" "}
        <Button kind="primary" size="sm">
          Favorite Article (64)
        </Button>
      </div>
    ),
  },
});
