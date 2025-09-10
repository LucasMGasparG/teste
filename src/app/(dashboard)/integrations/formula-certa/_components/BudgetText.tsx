import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { CopyButton } from '@/components/CopyButton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { supportedCurrencies } from '@/constants/supportedCurrencies';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';

type IFormulaCertaBudgetTextProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function FormulaCertaBudgetText({
  isOpen,
  onClose,
}: IFormulaCertaBudgetTextProps) {
  const locale = useLocale();
  const currency =
    supportedCurrencies[locale as keyof typeof supportedCurrencies];
  const t = useTranslations('FormulaCertaPage');
  const { savedBudgets, savedProducts } = useFormulaCertaContext();

  const budgetsValues = savedBudgets.reduce(
    (acc, budget) => {
      acc.value += budget.value + budget.discount;
      acc.discount += budget.discount;

      return acc;
    },
    { value: 0, discount: 0 } as { value: number; discount: number },
  );
  const productsValue = savedProducts.reduce(
    (acc, product) => {
      const discountPercentage = (product.discount ?? 0) / 100;

      const discount = product.price * product.quantity * discountPercentage;

      acc.value += product.price * product.quantity;
      acc.discount += discount;

      return acc;
    },
    { value: 0, discount: 0 } as { value: number; discount: number },
  );
  const total = budgetsValues.value + productsValue.value;
  const totalDiscount = budgetsValues.discount + productsValue.discount;
  const totalWithDiscount = total - totalDiscount;

  let header = '';

  if (savedBudgets.length > 0) {
    const { clientName, id } = savedBudgets[0];

    header = `${t('budget-client', {
      clientName,
      id: id.split('-')[0],
    })}\n\n${t('separator')}\n`;
  } else {
    header = `${t('total-value-with-discount', {
      value: totalWithDiscount.toLocaleString(locale, {
        style: 'currency',
        currency,
      }),
    })}\n\n${t('separator')}\n`;
  }

  const formulas = savedBudgets
    .map(
      budget =>
        `${t('manipulated-formula-number', {
          number: budget.id.split('-')[1],
        })}\n\n${budget.items
          .map(
            item =>
              item.editedDescription ??
              `${item.description} ${item.quantity} ${item.unit}`,
          )
          .join('\n')}\n${t('contains')}: ${budget.containInfo}${
          budget.doseInfo
        }\n\n${t('value')}: ${budget.value.toLocaleString(locale, {
          style: 'currency',
          currency,
        })}\n\n${t('separator')}\n`,
    )
    .join();

  const products = `${savedProducts
    .map(
      product =>
        `${t('retail')}\n\n${product.description}\n\n${t(
          'value',
        )}: ${product.price.toLocaleString(locale, {
          style: 'currency',
          currency,
        })}\n${t('quantity')}: ${product.quantity}\n${t('discount')}: ${(
          product.discountPrice ?? 0
        ).toLocaleString(locale, {
          style: 'currency',
          currency,
        })}\n${t('total-value')}: ${(
          product.total ?? product.price
        ).toLocaleString(locale, {
          style: 'currency',
          currency,
        })}`,
    )
    .join(`\n\n${t('separator')}\n`)}`;

  const [value, setValue] = useState<string>();

  useEffect(() => {
    if (isOpen) {
      setValue(
        `${header}${formulas}${products}${t('total-value-with-discount', {
          value: totalWithDiscount.toLocaleString(locale, {
            style: 'currency',
            currency,
          }),
        })}`,
      );
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('edit-budget-text')}</DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Textarea
            className="h-full max-h-[600px] overflow-y-scroll"
            value={value}
            onChange={event => setValue(event.target.value)}
          />

          <div className="absolute top-4 right-4">
            <CopyButton
              text={value ?? ''}
              toolTipLabel={t('copy-budget')}
              type="button"
              aria-label={t('copy-budget')}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
