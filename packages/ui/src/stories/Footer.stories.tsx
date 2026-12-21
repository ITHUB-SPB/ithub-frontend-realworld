import preview from "../../.storybook/preview";
import { Footer } from "../components/footer";

const meta = preview.meta({
  title: "UI/Footer",
  component: Footer,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
});

export const Default = meta.story();
