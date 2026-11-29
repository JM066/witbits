import classNames from "classnames";
import { memo } from "react";
import { get, useFormState } from "react-hook-form";
import Text from "../Text";
import useFormMethods from "./useFormMethods";
import { errorId } from "./errorId";
import styles from "./FormError.module.css";

type Props = {
  name: string;
  // Defaults to the message from the field's rules, or from setError.
  message?: string;
  className?: string;
};

function FormError({ name, message, className }: Props) {
  const { control } = useFormMethods();
  const { errors } = useFormState({ control, name });
  const error = get(errors, name);

  return (
    <Text
      as="p"
      id={errorId(name)}
      role="alert"
      size="caption"
      text={error ? (message ?? error.message ?? "") : ""}
      className={classNames(styles.error, className)}
      variant="error"
      align="end"
    />
  );
}

export default memo(FormError);
