import FormGroup from "@/shared/components/FormGroup";
import { EMAIL_PATTERN } from "@/shared/validation";
import { useStartSignUp } from "@hooks/api/useAuth";
import styles from "./SignUp.module.css";

export interface Details {
  email: string;
  password: string;
}

interface DetailsValues extends Details {
  confirmPassword: string;
}

const EMAIL_RULES = {
  required: "Email is required",
  pattern: { value: EMAIL_PATTERN, message: "Enter a valid email" },
};
const PASSWORD_RULES = {
  required: "Password is required",
  minLength: { value: 6, message: "Use at least 6 characters" },
  deps: ["confirmPassword"],
};
const CONFIRM_RULES = {
  required: "Confirm your password",
  validate: (value: string, values: Record<string, unknown>) =>
    value === values.password || "Passwords don't match",
};

interface Props {
  onCodeSent: (details: Details) => void;
}

const DetailsForm = ({ onCodeSent }: Props) => {
  const startSignUp = useStartSignUp();

  return (
    <FormGroup<DetailsValues>
      className={styles.form}
      onSubmit={async ({ email, password }) => {
        await startSignUp.mutateAsync(email);
        onCodeSent({ email, password });
      }}
      options={{
        defaultValues: { email: "", password: "", confirmPassword: "" },
      }}
    >
      <FormGroup.Input
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        rules={EMAIL_RULES}
      />
      <FormGroup.Error name="email" />

      <FormGroup.Input
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        rules={PASSWORD_RULES}
      />
      <FormGroup.Error name="password" />

      <FormGroup.Input
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        rules={CONFIRM_RULES}
      />
      <FormGroup.Error name="confirmPassword" />

      <FormGroup.Submit>Sign up</FormGroup.Submit>
      <FormGroup.Error name="root.server" />
    </FormGroup>
  );
};

export default DetailsForm;
