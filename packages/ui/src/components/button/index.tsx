import React from "react";

import classes from "./button.module.css";

export interface ButtonProps {
  /** Тип кнопки */
  kind: "primary" | "outlined" | "danger";
  /** Тип кнопки */
  filled?: boolean;
  /** Иконка кнопки*/
  icon?: React.ReactElement;
  /** Размер кнопки*/
  size?: "default" | "large";
  /** Текст кнопки */
  children: React.ReactElement;
  /** Обработчик кликов */
  onClick?: () => void;
  /** CSS-стили */
  style?: React.CSSProperties;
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
  style = {},
}: ButtonProps) => {
  const mode =
    kind === "primary"
      ? "storybook-button--primary"
      : kind === "outlined"
        ? "storybook-button--outlined"
        : "storybook-button--danger";

  return (
    <button
      className={[classes.btn, classes[`btn-${size}`], classes[`btn-${kind}`]].join(" ")}
      style={style}
      type={type}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
};
