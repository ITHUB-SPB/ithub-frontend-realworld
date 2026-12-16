import type { ReactNode } from "react";
import classes from "./tag.module.css";

export interface TagProps {
  /** Текст тега */
  label: string;
  /** Вариант оформления */
  variant?: "default" | "outline";
  /** Ссылка на страницу тега */
  href?: string;
  /** Иконка или другое содержимое перед текстом */
  icon?: ReactNode;
  /** Обработчик удаления тега */
  onRemove?: () => void;
}

export default function Tag({ label, variant = "default", href, icon, onRemove }: TagProps) {
  const tagClass = [classes.tag, classes[variant]].join(" ");

  const content = (
    <>
      {icon}
      {label}
    </>
  );

  return (
    <li className={classes.item}>
      {href ? (
        <a href={href} className={tagClass}>
          {content}
        </a>
      ) : (
        <span className={tagClass}>{content}</span>
      )}

      {onRemove && (
        <button
          type="button"
          className={classes.remove}
          onClick={onRemove}
          aria-label={`remove ${label}`}
        >
          x
        </button>
      )}
    </li>
  );
}
