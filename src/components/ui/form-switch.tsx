import * as SwitchPrimitive from '@radix-ui/react-switch';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import { Switch } from './switch';

type IProps<T extends FieldValues> = Omit<
  React.ComponentProps<typeof SwitchPrimitive.Root>,
  'form'
> & {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
};

export function FormSwitch<T extends FieldValues>({
  form,
  name,
  label,
  ...props
}: IProps<T>) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="flex gap-2">
            <FormControl>
              <Switch
                {...props}
                checked={field.value}
                onCheckedChange={field.onChange}
                {...field}
              />
            </FormControl>
            <FormLabel>{label}</FormLabel>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
