import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { BaseForm } from '@/app/(dashboard)/_components/base-form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';
import { api } from '@/lib/api';

type IFormValues = z.output<typeof formValidationSchema>;

const formValidationSchema = z.object({
  productCode: z.string().optional(),
  productDescription: z
    .string()
    .optional()
    .transform(value => value?.toUpperCase()),
});

export function SearchFormulaCertaProductsForm() {
  const t = useTranslations('FormulaCertaPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const { onSearchProducts, resetProducts, productsState } =
    useFormulaCertaContext();

  const buttonRef = useRef<HTMLButtonElement>(null);
  const [modalIsOpen, setModalIsOpen] = useState(false);

  const form = useForm<IFormValues>({
    resolver: zodResolver(formValidationSchema),
    defaultValues: {
      productCode: '',
      productDescription: '',
    },
  });

  const handleSearchProducts: SubmitHandler<IFormValues> = async values => {
    try {
      if (values.productCode === '' && values.productDescription === '') {
        toast.error(t('search-error'));

        return;
      }

      if (productsState === 'not-saved') {
        setModalIsOpen(true);

        return;
      }

      onSearchProducts(undefined);

      const response = await api.post(
        '/external/formula-certa/products',
        values,
      );

      toast.success(t('products-found', { count: response.data.length }));

      onSearchProducts(response.data);

      form.reset();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('search-error-default'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  function handleConfirmNewSearchWithNotSavedProducts() {
    resetProducts();
    setModalIsOpen(false);
  }

  useEffect(() => {
    if (productsState === 'reseted') {
      buttonRef.current?.click();
    }
  }, [productsState]);

  return (
    <>
      <Form {...form}>
        <BaseForm
          className="max-w-full"
          onSubmit={form.handleSubmit(handleSearchProducts)}
        >
          <FormInput
            form={form}
            name="productCode"
            label={t('product-code-label')}
            placeholder={t('product-code-placeholder')}
          />

          <FormInput
            form={form}
            name="productDescription"
            label={t('product-description-label')}
            placeholder={t('product-description-placeholder')}
          />

          <Button
            className="w-full"
            type="submit"
            isLoading={form.formState.isSubmitting}
            ref={buttonRef}
          >
            {t('search-button')}
          </Button>
        </BaseForm>
      </Form>

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirm-modal-title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('confirm-modal-description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmNewSearchWithNotSavedProducts}
            >
              {t('confirm-button')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
