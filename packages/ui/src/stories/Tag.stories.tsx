import preview from "../../.storybook/preview";
import { Tag } from "../components/tag";
const meta = preview.meta({ title: "UI/Tag", component: Tag, args: { children: "reading" } });
export const Label = meta.story();
export const Link = meta.story({ args: { href: "/tag/reading" } });
