import preview from "../../.storybook/preview";
import { ArticleMeta } from "../components/article";
import BannerComponent from "../components/banner";

const meta = preview.meta({
  component: BannerComponent,
  title: "UI/Banner",
});

export const Main = meta.story({
  args: {
    heading: "RealWorld",
    children: <p>A place to share your knowledge.</p>,
  },
});

export const Detail = meta.story({
  args: {
    heading: "How to build webapps that scale",
    children: (
      <ArticleMeta
        author={{ username: "John Doe", image: "/avatars/john-avatar.jpg" }}
        date="2026-01-20T12:00:00Z"
      />
    ),
  },
});
