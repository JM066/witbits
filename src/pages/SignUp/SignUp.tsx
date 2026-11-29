import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import AuthLayout from "@/components/views/AuthLayout";
import Button from "@/shared/components/Button";
import Text from "@/shared/components/Text";
import DetailsForm, { type Details } from "./DetailsForm";
import CodeForm from "./CodeForm";
import styles from "./SignUp.module.css";

const SignUp = () => {
  const [details, setDetails] = useState<Details | null>(null);
  const headingRef = useRef<HTMLElement>(null);
  const stepChanged = useRef(false);

  // Switching steps unmounts the focused form, so move focus to the new heading.
  useEffect(() => {
    if (!stepChanged.current) return;
    stepChanged.current = false;
    headingRef.current?.focus();
  }, [details]);

  const goToStep = (next: Details | null) => {
    stepChanged.current = true;
    setDetails(next);
  };

  if (details) {
    return (
      <AuthLayout title="Check your email" headingRef={headingRef}>
        <Text
          variant="secondary"
          text={`Enter the code we sent to ${details.email}.`}
        />
        <CodeForm details={details} />
        <Button
          variant="secondary"
          className={styles.back}
          onClick={() => goToStep(null)}
        >
          Use a different email
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Sign up"
      headingRef={headingRef}
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <DetailsForm onCodeSent={goToStep} />
    </AuthLayout>
  );
};

export default SignUp;
