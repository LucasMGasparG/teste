import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';

type IProps<T extends FieldValues> = Omit<
  React.ComponentProps<'select'>,
  'form'
> & {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
  options: Array<{
    label: string;
    value: string;
  }>;
};

export function FormSelect<T extends FieldValues>({
  form,
  name,
  placeholder,
  label,
  options,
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
              <Select
                defaultValue={field.value}
                onValueChange={field.onChange}
                {...field}
              >
                <SelectTrigger
                  className="aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20 w-full"
                  aria-invalid={!!form.formState.errors[name]?.message}
                >
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {options.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
