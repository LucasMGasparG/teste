import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ButtonHTMLAttributes, useState } from 'react';
import { toast } from 'sonner';
import { twMerge } from 'tailwind-merge';

import { ButtonIcon } from './ui/button-icon';

type ICopyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  'aria-label': string;
  text?: string;
  type: 'submit' | 'button';
  toolTipLabel: string;
  isLoading?: boolean;
};

export function CopyButton({
  text,
  isLoading,
  className,
  toolTipLabel,
  ...props
}: ICopyButtonProps) {
  const t = useTranslations('CopyButtonComponent');
  const [hasCopied, setHasCopied] = useState(false);

  async function handleCopy() {
    try {
      if (!text) {
        return;
      }

      await navigator.clipboard.writeText(text);

      setHasCopied(true);

      setTimeout(() => {
        setHasCopied(false);
      }, 2000);
    } catch {
      toast.error(t('error-copy-text'));
    }
  }

  return (
    <div className="relative">
      <ButtonIcon
        variant="secondary"
        className={twMerge('peer', className)}
        disabled={isLoading}
        onClick={handleCopy}
        {...props}
      >
        {!hasCopied ? <Copy /> : <Check />}
      </ButtonIcon>

      <span className="bg-secondary before:border-t-secondary border-border text-secondary-foreground invisible absolute bottom-[100%] left-1/2 -translate-x-1/2 rounded-lg border px-4 py-1 text-xs whitespace-nowrap opacity-0 transition-all peer-hover:visible peer-hover:bottom-[130%] peer-hover:opacity-100 before:absolute before:top-full before:left-1/2 before:-translate-x-1/2 before:border-8 before:border-x-transparent before:border-b-transparent">
        {hasCopied ? t('copied') : toolTipLabel}
      </span>
    </div>
  );
}
