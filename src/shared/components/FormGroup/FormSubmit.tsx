import { memo, type ButtonHTMLAttributes } from "react";
import { useFormState } from "react-hook-form";
import Button from "../Button";
import useFormMethods from "./useFormMethods";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type">;

function FormSubmit({ children, ...rest }: Props) {
  const { control } = useFormMethods();
  const { isSubmitting } = useFormState({ control });

  return (
    <Button
      type="submit"
      {...rest}
      loading={isSubmitting}
      aria-busy={isSubmitting || undefined}
      margin
    >
      {children}
    </Button>
  );
}

export default memo(FormSubmit);
