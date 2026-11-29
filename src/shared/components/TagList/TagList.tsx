import classNames from "classnames";
import styles from "./TagList.module.css";

interface Props {
  tags: string[];
  label: string;
  className?: string;
}

function TagList({ tags, label, className }: Props) {
  return (
    <ul className={classNames(styles.list, className)} aria-label={label}>
      {tags.map((tag) => (
        <li key={tag} className={styles.tag}>
          {tag}
        </li>
      ))}
    </ul>
  );
}

export default TagList;
