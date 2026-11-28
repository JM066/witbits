import { memo, type ReactNode } from "react";
import classNames from "classnames";
import styles from "./Content.module.css";
import Text from "@/shared/components/Text";

interface Props {
  title: string;
  description: string;
  categories: string[];
  action?: ReactNode;
  className?: string;
}

function Content({ title, description, categories, action, className }: Props) {
  return (
    <div className={classNames(styles.content, className)}>
      <Text as="h2" size="heading" text={title} />
      <Text
        variant="secondary"
        className={styles.description}
        text={description}
      />
      <div className={styles.footer}>
        <ul className={styles.tags} aria-label="Categories">
          {categories.map((category) => (
            <li key={category} className={styles.tag}>
              {category.replace(/-/g, " ")}
            </li>
          ))}
        </ul>
        {action}
      </div>
    </div>
  );
}

export default memo(Content);
