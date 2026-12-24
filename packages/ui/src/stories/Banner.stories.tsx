import preview from "../../.storybook/preview";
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
    children: <p>By Morgan Lee · October 10, 2026</p>,
  },
});
