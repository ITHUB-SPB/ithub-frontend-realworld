import classes from "./select.module.css";

type SelectProps = {
  multiple: boolean;
  size: number;
  children: React.ReactNode;
};

export default function Select({ multiple, size, children, ...rest }: SelectProps) {
  return (
    <select className={classes.select} multiple={multiple} size={size} {...rest}>
      {children}
    </select>
  );
}
