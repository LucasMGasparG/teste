import { CircleSlash2, ShoppingCart, Trash } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supportedCurrencies } from '@/constants/supportedCurrencies';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';

type IFormulaCertaCartProps = {
  onGenerateImage: () => void;
  onGenerateText: () => void;
};

export function FormulaCertaCart({
  onGenerateImage,
  onGenerateText,
}: IFormulaCertaCartProps) {
  const locale = useLocale();
  const currency =
    supportedCurrencies[locale as keyof typeof supportedCurrencies];
  const t = useTranslations('FormulaCertaPage');
  const {
    savedBudgets,
    savedProducts,
    removeBudget,
    removeProduct,
    resetSavedData,
  } = useFormulaCertaContext();

  const [toggleShowCart, setToggleShowCart] = useState(false);

  function handleGenerateBudgetImage() {
    setToggleShowCart(false);
    onGenerateImage();
  }

  function handleGenerateBudgetText() {
    setToggleShowCart(false);
    onGenerateText();
  }

  return (
    <div>
      <div className="relative">
        <ButtonIcon
          className="rounded-full"
          aria-label={t('cart-view')}
          onClick={() => setToggleShowCart(true)}
          type="button"
        >
          <ShoppingCart />
        </ButtonIcon>

        {(savedBudgets.length > 0 || savedProducts.length > 0) && (
          <span className="bg-destructive absolute -top-1 right-0 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white">
            {savedBudgets.length + savedProducts.length}
          </span>
        )}
      </div>

      <Dialog open={toggleShowCart} onOpenChange={setToggleShowCart}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('cart-title')}</DialogTitle>
            <DialogDescription>
              Forneça um feedback para a avaliação deste usuário sobre nosso
              painel
            </DialogDescription>
          </DialogHeader>

          {savedBudgets.length === 0 && savedProducts.length === 0 ? (
            <div className="my-10 flex flex-col items-center justify-center gap-4">
              <CircleSlash2 className="text-destructive text-4xl" />

              <p className="text-secondary-foreground text-lg font-medium">
                {t('cart-empty')}
              </p>
            </div>
          ) : (
            <>
              <div className="h-[500px] space-y-4 overflow-y-auto pr-4">
                {savedBudgets.length > 0 && (
                  <section className="space-y-4">
                    <h3>
                      {t('budgets-title')} ({savedBudgets.length})
                    </h3>

                    {savedBudgets.map(budget => (
                      <div
                        key={budget.id}
                        className="border-border bg-card flex items-center justify-between rounded-xl border p-4"
                      >
                        <div>
                          <p className="text-xs font-bold">
                            {t('formula-budget-number', { id: budget.id })}
                          </p>
                          <p className="text-xs">
                            {t('items-count', { count: budget.items.length })}
                          </p>
                          <p className="text-xs">
                            {t('price')}:{' '}
                            {(budget.value + budget.discount).toLocaleString(
                              locale,
                              {
                                style: 'currency',
                                currency,
                              },
                            )}
                          </p>
                          <p className="text-xs">
                            {t('discount')}:{' '}
                            {budget.discount.toLocaleString(locale, {
                              style: 'currency',
                              currency,
                            })}
                          </p>
                          <p className="text-xs">
                            {t('total')}:{' '}
                            {budget.value.toLocaleString(locale, {
                              style: 'currency',
                              currency,
                            })}
                          </p>
                        </div>

                        <ButtonIcon
                          type="button"
                          variant="destructive"
                          aria-label={t('remove-budget')}
                          onClick={() => removeBudget(budget.id)}
                        >
                          <Trash />
                        </ButtonIcon>
                      </div>
                    ))}
                  </section>
                )}

                {savedProducts.length > 0 && (
                  <section className="space-y-4">
                    <h3>
                      {t('products-title')} ({savedProducts.length})
                    </h3>

                    {savedProducts.map(product => (
                      <div
                        key={product.id}
                        className="border-border bg-card flex items-center justify-between rounded-xl border p-4"
                      >
                        <div>
                          <p className="text-xs font-bold">
                            {t('product-description', {
                              description: product.description,
                            })}
                          </p>
                          <p className="text-xs">
                            {t('quantity')}: {product.quantity}
                          </p>
                          <p className="text-xs">
                            {t('price')}:{' '}
                            {product.price.toLocaleString(locale, {
                              style: 'currency',
                              currency,
                            })}
                          </p>
                          <p className="text-xs">
                            {t('discount')}:{' '}
                            {(product.discountPrice ?? 0).toLocaleString(
                              locale,
                              {
                                style: 'currency',
                                currency,
                              },
                            )}
                          </p>
                          <p className="text-xs">
                            {t('total')}:{' '}
                            {(
                              product.total ?? product.price * product.quantity
                            ).toLocaleString(locale, {
                              style: 'currency',
                              currency,
                            })}
                          </p>
                        </div>

                        <ButtonIcon
                          variant="destructive"
                          type="button"
                          aria-label={t('remove-product')}
                          onClick={() => removeProduct(product.id)}
                        >
                          <Trash />
                        </ButtonIcon>
                      </div>
                    ))}
                  </section>
                )}
              </div>

              <div className="mt-4 flex gap-2" />
            </>
          )}

          <DialogFooter className="grid grid-cols-3">
            <Button
              variant="destructive"
              type="button"
              onClick={resetSavedData}
            >
              {t('clear-cart')}
            </Button>
            <Button type="button" onClick={handleGenerateBudgetImage}>
              {t('generate-image')}
            </Button>
            <Button type="button" onClick={handleGenerateBudgetText}>
              {t('generate-text')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
