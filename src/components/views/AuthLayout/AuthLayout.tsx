import { type ReactNode, type Ref } from "react";
import Text from "@/shared/components/Text";
import styles from "./AuthLayout.module.css";

interface Props {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  // Lets the page move focus to the heading, e.g. when switching steps.
  headingRef?: Ref<HTMLElement>;
}

function AuthLayout({ title, children, footer, headingRef }: Props) {
  return (
    <div className={styles.page}>
      <Text
        as="h1"
        size="title"
        text={title}
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
      />
      {children}
      {footer && <p className={styles.footer}>{footer}</p>}
    </div>
  );
}

export default AuthLayout;
