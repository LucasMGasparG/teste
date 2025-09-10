import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import { Textarea } from './textarea';

type IProps<T extends FieldValues> = Omit<
  React.ComponentProps<'textarea'>,
  'form'
> & {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
};

export function FormTextarea<T extends FieldValues>({
  form,
  name,
  placeholder,
  label,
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
              <Textarea
                placeholder={placeholder}
                className="resize-none"
                {...props}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
