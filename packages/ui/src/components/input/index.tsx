import classes from "./input.module.css";

export interface InputProps extends Partial<
    Pick<React.HTMLProps<HTMLInputElement>, "type" | "disabled" | "placeholder">
> {
    size?: "md" | "lg";
}

export default function Input({
    placeholder = "",
    disabled = false,
    type = "text",
    size = "md",
}: InputProps) {
    return (
        <input
            type={type}
            className={[
                classes.input,
                size === "lg" ? classes.large : "",
            ].join(" ")}
            disabled={disabled}
            placeholder={placeholder}
        />
    );
}
