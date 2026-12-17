import classes from "./textarea.module.css";

type TextareaProps = {
  rows: number;
  placeholder: string;
};

export default function Textarea({ rows, placeholder, ...rest }: TextareaProps) {
  return <textarea className={classes.textarea} rows={rows} placeholder={placeholder} {...rest}></textarea>;
}
