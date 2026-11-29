import { memo, type ReactNode } from "react";
import classNames from "classnames";
import styles from "./Content.module.css";
import Text from "@/shared/components/Text";
import TagList from "@/shared/components/TagList";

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
        <TagList
          label="Categories"
          tags={categories.map((category) => category.replace(/-/g, " "))}
        />
        {action}
      </div>
    </div>
  );
}

export default memo(Content);
