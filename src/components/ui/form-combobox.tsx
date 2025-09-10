import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import { cn } from '@/lib/utils';

import { Button } from './button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command';
import { FormField, FormItem, FormLabel, FormMessage } from './form';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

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
    value: string | number;
  }>;
};

export function FormCombobox<T extends FieldValues>({
  form,
  name,
  placeholder,
  label,
  options,
}: IProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div>
            <Popover modal open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    'w-full justify-between',
                    !field.value && 'text-muted-foreground/70',
                    !!form.formState.errors[name]?.message &&
                      'border-destructive ring-destructive/20 dark:ring-destructive ring',
                  )}
                >
                  {(Array.isArray(field.value) && field.value.length > 0) ||
                  (!Array.isArray(field.value) && field.value)
                    ? options.find(option => option.value === field.value)
                        ?.label
                    : placeholder}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-[--radix-popover-trigger-width] p-0"
              >
                <Command>
                  <CommandInput placeholder={placeholder} />
                  <CommandList>
                    <CommandEmpty>No items found.</CommandEmpty>
                    <CommandGroup>
                      {options.map(option => (
                        <CommandItem
                          value={option.label}
                          key={option.value}
                          onSelect={() => {
                            form.setValue(name, option.value as any, {
                              shouldValidate: true,
                              shouldTouch: true,
                              shouldDirty: true,
                            });
                            setOpen(false);
                          }}
                        >
                          {option.label}
                          <Check
                            className={cn(
                              'ml-auto',
                              option.value === field.value
                                ? 'opacity-100'
                                : 'opacity-0',
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
