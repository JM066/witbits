import { Link } from "react-router";
import Button from "@/shared/components/Button";
import Text from "@/shared/components/Text";
import { useCurrentUser, useSignOut } from "@hooks/api/useAuth";
import styles from "./AccountNav.module.css";

const AccountNav = () => {
  const { data: user, isPending } = useCurrentUser();
  const signOut = useSignOut();

  if (isPending) return null;

  if (user && !user.isAnonymous) {
    return (
      <nav className={styles.nav} aria-label="Account">
        <Text
          variant="secondary"
          text={user.email ?? ""}
          title={user.email ?? undefined}
          className={styles.email}
        />
        <Button
          variant="secondary"
          loading={signOut.isPending}
          onClick={() => signOut.mutate()}
        >
          Log out
        </Button>
        {signOut.isError && (
          <Text
            role="alert"
            variant="error"
            size="caption"
            text="Couldn't log out. Try again."
          />
        )}
      </nav>
    );
  }

  return (
    <nav className={styles.nav} aria-label="Account">
      <Link to="/login" className={styles.link}>
        Log in
      </Link>
      <Link to="/signup" className={styles.link}>
        Sign up
      </Link>
    </nav>
  );
};

export default AccountNav;
