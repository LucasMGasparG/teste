import { Check, ChevronsUpDown, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import { cn } from '@/lib/utils';

import { Badge } from './badge';
import { Button } from './button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command';
import {
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

type IOption = {
  label: string;
  value: string | number;
};

type IProps<T extends FieldValues> = Omit<
  React.ComponentProps<'select'>,
  'form'
> & {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
  options: Array<IOption>;
};

export function FormMultiCombobox<T extends FieldValues>({
  form,
  name,
  placeholder,
  label,
  options,
}: IProps<T>) {
  const [open, setOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<IOption[]>(
    form.getValues(name),
  );

  const toggleItem = (item: IOption) => {
    setSelectedItems(prev =>
      prev.find(i => i.value === item.value)
        ? prev.filter(i => i.value !== item.value)
        : [...prev, item],
    );
  };

  const removeItem = (item: IOption) => {
    setSelectedItems(prev => prev.filter(i => i.value !== item.value));
  };

  useEffect(() => {
    form.setValue(name, selectedItems as any, {
      shouldValidate: true,
      shouldTouch: true,
      shouldDirty: true,
    });
  }, [selectedItems]);

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div>
            <Popover open={open} onOpenChange={setOpen}>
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
                  {selectedItems.length > 0
                    ? `${selectedItems.length} item(s) selecionados`
                    : placeholder}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="p-0">
                <Command>
                  <CommandInput placeholder={placeholder} />
                  <CommandList>
                    <CommandEmpty>No items found.</CommandEmpty>
                    <CommandGroup>
                      {options.map(option => {
                        const isSelected = selectedItems.some(
                          i => i.value === option.value,
                        );

                        return (
                          <CommandItem
                            value={option.label}
                            key={option.value}
                            onSelect={() => {
                              toggleItem(option);
                            }}
                          >
                            {option.label}
                            <Check
                              className={cn(
                                'ml-auto',
                                isSelected ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <FormMessage />
            {selectedItems.length > 0 && (
              <FormDescription>
                <div className="dark:bg-input/30 bg-background border-border mt-2 flex flex-wrap gap-2 rounded-lg border p-2">
                  {selectedItems.map(item => (
                    <Badge
                      key={item.value}
                      variant="secondary"
                      className="flex items-center gap-2"
                    >
                      {item.label}
                      <button onClick={() => removeItem(item)}>
                        <X className="h-4 w-4" />
                      </button>
                    </Badge>
                  ))}
                  <Badge
                    variant="destructive"
                    className="flex items-center gap-2"
                  >
                    <button type="button" onClick={() => setSelectedItems([])}>
                      <X className="h-4 w-4" />
                    </button>
                  </Badge>
                </div>
              </FormDescription>
            )}
          </div>
        </FormItem>
      )}
    />
  );
}
