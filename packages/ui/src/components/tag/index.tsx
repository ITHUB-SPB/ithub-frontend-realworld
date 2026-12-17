import classes from "./tag.module.css";
import cn from "classnames";

type TagProps = {
  tag: string;
};

type TagsProps = {
  tagList: string[];
};

export function Tag({ tag }: TagProps) {
  const tagClasses = cn(
    `${classes["tag-default"]} ${classes["tag-pill"]} ${classes["tag-outline"]}`,
  );
  return <li className={tagClasses}>{tag}</li>;
}

export function Tags({ tagList }: TagsProps) {
  return (
    <ul className={classes["tag-list"]}>
      {tagList.map((tag) => (
        <Tag key={tag} tag={tag} />
      ))}
    </ul>
  );
}
