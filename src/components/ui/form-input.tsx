import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import { Input } from './input';

type IProps<T extends FieldValues> = Omit<
  React.ComponentProps<'input'>,
  'form'
> & {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
};

export function FormInput<T extends FieldValues>({
  form,
  name,
  placeholder,
  label,
  type,
  ...props
}: IProps<T>) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div>
            <FormControl>
              <Input
                type={type}
                placeholder={placeholder}
                {...field}
                {...props}
              />
            </FormControl>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
