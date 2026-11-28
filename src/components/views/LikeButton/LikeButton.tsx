import { memo } from "react";
import classNames from "classnames";
import styles from "./LikeButton.module.css";

const compactNumber = new Intl.NumberFormat("en", { notation: "compact" });

interface Props {
  cardId: string;
  cardTitle: string;
  likes: number;
  liked: boolean;
  onToggle: (toggle: { cardId: string; liked: boolean }) => void;
}

function LikeButton({ cardId, cardTitle, likes, liked, onToggle }: Props) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-pressed={liked}
      onClick={() => onToggle({ cardId, liked })}
    >
      {/* Compact count for sighted users, exact count for screen readers. */}
      <span aria-hidden="true">
        <span className={classNames(styles.heart, liked && styles.liked)}>
          {liked ? "♥" : "♡"}
        </span>{" "}
        {compactNumber.format(likes)}
      </span>
      <span className="visually-hidden">
        Like {cardTitle}, {likes.toLocaleString("en")} likes
      </span>
    </button>
  );
}

export default memo(LikeButton);
