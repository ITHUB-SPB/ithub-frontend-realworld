import React from "react";
import type { CSSProperties, ReactNode } from "react";

import classes from "./button.module.css";

export interface ButtonProps {
    /** Назначение кнопки */
    kind: "primary" | "secondary" | "danger";
    /** Оформление кнопки (заливка)*/
    filled?: boolean;
    /** Иконка кнопки*/
    icon?: ReactNode;
    /** Размер кнопки*/
    size?: "sm" | "md" | "lg";
    /** Содержимое кнопки */
    children: ReactNode;
    /** Обработчик кликов */
    onClick?: () => void;
    /** CSS-стили */
    style?: CSSProperties;
    /** Тип (обычная или для отправки форм) */
    type?: "button" | "submit";
    /** Состояние */
    disabled?: boolean;
}

/** Основной UI-компонент для пользовательских взаимодействий */
export const Button = ({
    kind,
    filled = false,
    icon,
    type = "button",
    size = "md",
    children,
    disabled = false,
    onClick,
    style,
}: ButtonProps) => {
    // https://github.com/Jedwatson/classnames

    const variantClass =
        kind === "danger"
            ? classes["btn-outline-danger"]
            : classes[filled ? `btn-${kind}` : `btn-outline-${kind}`];

    return (
        <button
            className={[
                classes.btn,
                classes[`btn-${size}`],
                variantClass
            ].join(" ")}
            style={style}
            type={type}
            disabled={disabled}
            onClick={onClick}
        >
            {icon && <span className={classes.icon}>{icon}</span>}
            {children}
        </button>
    );
};
