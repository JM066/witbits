import { ReactNode } from "react";
import {
  useForm,
  UseFormProps,
  SubmitHandler,
  FieldValues,
} from "react-hook-form";
import Form from "../Form";
import { FormProvider } from "./FormContext";
import FormInput from "./FormInput";
import FormError from "./FormError";
import FormSubmit from "./FormSubmit";

interface Props<TFormValues extends FieldValues> {
  children: ReactNode;
  onSubmit: SubmitHandler<TFormValues>;
  options?: UseFormProps<TFormValues>;
  className?: string;
}

function FormGroup<TFormValues extends FieldValues>({
  children,
  onSubmit,
  options,
  className,
}: Props<TFormValues>) {
  const methods = useForm<TFormValues>(options);
  // A rejected onSubmit becomes a form-level error, shown by
  // <FormGroup.Error name="root.server" />.
  const submit = methods.handleSubmit(async (data, event) => {
    try {
      await onSubmit(data, event);
    } catch (error) {
      methods.setError("root.server", {
        message:
          error instanceof Error ? error.message : "Something went wrong.",
      });
    }
  });

  return (
    <FormProvider value={methods}>
      <Form className={className} onSubmit={submit}>
        {children}
      </Form>
    </FormProvider>
  );
}

FormGroup.Input = FormInput;
FormGroup.Error = FormError;
FormGroup.Submit = FormSubmit;

export default FormGroup;
