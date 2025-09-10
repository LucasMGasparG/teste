import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import { MultiInput } from './multi-input';

type IProps<T extends FieldValues> = Omit<
  React.ComponentProps<'input'>,
  'form'
> & {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
};

export function FormMultiInput<T extends FieldValues>({
  form,
  name,
  placeholder,
  label,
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
              <MultiInput placeholder={placeholder} {...field} />
            </FormControl>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
