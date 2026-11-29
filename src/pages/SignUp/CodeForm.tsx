import { useNavigate } from "react-router";
import FormGroup from "@/shared/components/FormGroup";
import { useCompleteSignUp } from "@hooks/api/useAuth";
import type { Details } from "./DetailsForm";
import styles from "./SignUp.module.css";

const CODE_RULES = {
  required: "Enter the code from the email",
  // Supabase's code length is a project setting (6–10 digits).
  pattern: { value: /^\d{6,10}$/, message: "Enter the code from the email" },
};

const CodeForm = ({ details }: { details: Details }) => {
  const navigate = useNavigate();
  const completeSignUp = useCompleteSignUp();

  return (
    <FormGroup<{ code: string }>
      className={styles.form}
      onSubmit={async ({ code }) => {
        await completeSignUp.mutateAsync({ ...details, code: code.trim() });
        navigate("/");
      }}
      options={{ defaultValues: { code: "" } }}
    >
      <FormGroup.Input
        name="code"
        label="Code"
        autoComplete="one-time-code"
        inputMode="numeric"
        rules={CODE_RULES}
      />
      <FormGroup.Error name="code" />

      <FormGroup.Submit>Create account</FormGroup.Submit>
      <FormGroup.Error name="root.server" />
    </FormGroup>
  );
};

export default CodeForm;
