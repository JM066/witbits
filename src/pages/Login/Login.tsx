import { Link, useNavigate } from "react-router";
import FormGroup from "@/shared/components/FormGroup";
import AuthLayout from "@/components/views/AuthLayout";
import { EMAIL_PATTERN } from "@/shared/validation";
import { useSignIn } from "@hooks/api/useAuth";
import styles from "./Login.module.css";

interface LoginValues {
  email: string;
  password: string;
}

const EMAIL_RULES = {
  required: "Email is required",
  pattern: { value: EMAIL_PATTERN, message: "Enter a valid email" },
};
const PASSWORD_RULES = { required: "Password is required" };

const Login = () => {
  const navigate = useNavigate();
  const signIn = useSignIn();

  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          No account yet? <Link to="/signup">Sign up</Link>
        </>
      }
    >
      <FormGroup<LoginValues>
        className={styles.form}
        onSubmit={async (values) => {
          await signIn.mutateAsync(values);
          navigate("/");
        }}
        options={{ defaultValues: { email: "", password: "" } }}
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
          autoComplete="current-password"
          rules={PASSWORD_RULES}
        />
        <FormGroup.Error name="password" />

        <FormGroup.Submit>Log in</FormGroup.Submit>
        <FormGroup.Error name="root.server" />
      </FormGroup>
    </AuthLayout>
  );
};

export default Login;
