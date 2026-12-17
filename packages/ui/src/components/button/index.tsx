import React from "react";

import classes from "./button.module.css";

export interface ButtonProps {
  /** Назначение кнопки */
  kind: "primary" | "secondary" | "danger" | "outlined";
  /** Оформление кнопки (заливка)*/
  filled?: boolean;
  /** Иконка кнопки*/
  icon?: React.ReactElement;
  /** Размер кнопки*/
  size?: "sm" | "md" | "lg";
  /** Содержимое кнопки */
  children: React.ReactElement | string | Array<React.ReactElement | string>;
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
  // https://github.com/Jedwatson/classnames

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