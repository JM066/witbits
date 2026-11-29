import { memo, InputHTMLAttributes } from "react";
import {
  useController,
  UseControllerProps,
  FieldValues,
} from "react-hook-form";
import useFormMethods from "./useFormMethods";
import Input from "@/shared/components/Input";
import { errorId } from "./errorId";

type Props = {
  name: string;
  label: string;
  rules?: UseControllerProps<FieldValues>["rules"];
} & Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "min" | "max" | "className" | "autoComplete" | "inputMode"
>;

function FormInput({
  label,
  name,
  type,
  min,
  max,
  rules,
  className,
  autoComplete,
  inputMode,
}: Props) {
  const { control } = useFormMethods();
  // Controlled via useController so each field subscribes to form state itself.
  const {
    field: { ref, ...field },
    fieldState: { invalid },
  } = useController({ control, name, rules });
  const isNumeric = type === "range" || type === "number";

  return (
    <Input
      label={label}
      type={type}
      min={min}
      max={max}
      className={className}
      autoComplete={autoComplete}
      inputMode={inputMode}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? errorId(name) : undefined}
      name={field.name}
      ref={ref}
      value={field.value ?? ""}
      onBlur={field.onBlur}
      onChange={(e) =>
        field.onChange(isNumeric ? e.target.valueAsNumber : e.target.value)
      }
    />
  );
}

export default memo(FormInput);
