'use client';

import { X } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

import { Badge } from './badge';

type IMultiInputProps = {
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  name?: string;
};

export function MultiInput({
  value = [],
  onChange,
  placeholder,
  className,
  disabled,
  name,
}: IMultiInputProps) {
  const [inputValue, setInputValue] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  const addItem = (item: string) => {
    const trimmed = item.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange?.([...value, trimmed]);
    }
  };

  const removeItem = (item: string) => {
    onChange?.(value.filter(i => i !== item));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['Enter', ',', 'Tab'].includes(e.key)) {
      e.preventDefault();
      addItem(inputValue);
      setInputValue('');
    }
    if (e.key === 'Backspace' && inputValue === '' && value.length) {
      removeItem(value[value.length - 1]);
    }
  };

  return (
    <div
      className={cn(
        'border-input dark:bg-input/30 focus-within:ring-ring/50 focus-within:border-ring flex min-h-9 w-full flex-wrap items-center gap-2 rounded-md border bg-transparent p-2 shadow-xs transition-[color,box-shadow] focus-within:ring-2',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      {value.map(item => (
        <Badge key={item}>
          {item}
          <button type="button" onClick={() => removeItem(item)}>
            <X className="h-4 w-4" />
          </button>
        </Badge>
      ))}

      <input
        ref={inputRef}
        type="text"
        name={name}
        disabled={disabled}
        value={inputValue}
        placeholder={placeholder}
        className="placeholder:text-muted-foreground/70 flex-1 bg-transparent text-sm outline-none"
        onChange={e => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
