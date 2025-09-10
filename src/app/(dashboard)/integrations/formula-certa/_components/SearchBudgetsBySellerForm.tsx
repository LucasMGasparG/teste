'use client';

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
import { FormCombobox } from '@/components/ui/form-combobox';
import { FormInput } from '@/components/ui/form-input';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';
import { api } from '@/lib/api';

type IBranch = {
  id: string;
  description: string;
};

type ISearchBudgetsBySellerFormProps = {
  branches: IBranch[];
};

type ISeller = {
  id: string;
  name: string;
};

type IFormValues = {
  branchId: string;
  startDate: string;
  endDate: string;
  sellerId: string;
};

export function SearchBudgetsBySellerForm({
  branches,
}: ISearchBudgetsBySellerFormProps) {
  const t = useTranslations('FormulaCertaPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formValidationSchema = z.object({
    branchId: z.string().min(1, t('select-branch')),
    startDate: z.string().min(1, t('start-date-required')),
    endDate: z.string().min(1, t('end-date-required')),
    sellerId: z.string().min(1, t('select-seller')),
  });

  const { onSearchBudgets, budgetsState, resetBudgets } =
    useFormulaCertaContext();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [sellers, setSellers] = useState<ISeller[]>([]);

  const form = useForm<IFormValues>({
    resolver: zodResolver(formValidationSchema),
    defaultValues: {
      branchId: '',
      endDate: '',
      sellerId: '',
      startDate: '',
    },
  });

  const watchFilialField = form.watch('branchId');

  const handleSearchBudgets: SubmitHandler<IFormValues> = async values => {
    try {
      if (budgetsState === 'not-saved') {
        setModalIsOpen(true);

        return;
      }

      onSearchBudgets(undefined);

      const response = await api.post(
        '/external/formula-certa/budgets-by-seller',
        values,
      );

      const { budgets } = response.data;

      toast.success(t('found-budgets', { count: budgets.length }));

      onSearchBudgets(response.data);

      form.reset();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('fetch-budgets-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  function handleConfirmNewSearchWithNotSavedBudgets() {
    resetBudgets();
    setModalIsOpen(false);
  }

  useEffect(() => {
    if (watchFilialField && watchFilialField.trim() !== '') {
      setSellers([]);

      api
        .post('/external/formula-certa/sellers', {
          branchId: watchFilialField,
        })
        .then(response => {
          if (response.data.length === 0) {
            toast.error(t('no-sellers-found'));
          }

          setSellers(response.data);
        })
        .catch(() => {
          toast.error(t('fetch-sellers-error'));
        });
    }
  }, [watchFilialField]);

  useEffect(() => {
    if (budgetsState === 'reseted') {
      buttonRef.current?.click();
    }
  }, [budgetsState]);

  return (
    <>
      <Form {...form}>
        <BaseForm
          className="max-w-full"
          onSubmit={form.handleSubmit(handleSearchBudgets)}
        >
          <FormCombobox
            form={form}
            name="branchId"
            label={t('branch')}
            placeholder={t('select-branch')}
            options={branches.map(({ id, description }) => ({
              label: `${id} - ${description}`,
              value: id,
            }))}
          />

          <FormInput
            form={form}
            name="startDate"
            type="date"
            label={t('start-date')}
            placeholder={t('select-start-date')}
          />

          <FormInput
            form={form}
            name="endDate"
            type="date"
            label={t('end-date')}
            placeholder={t('select-end-date')}
          />

          <FormCombobox
            form={form}
            name="branchId"
            label={t('seller')}
            placeholder={t('select-seller')}
            options={sellers.map(({ id, name }) => ({
              label: name,
              value: id,
            }))}
          />

          <Button
            className="w-full"
            type="submit"
            isLoading={form.formState.isSubmitting}
            ref={buttonRef}
          >
            {t('search')}
          </Button>
        </BaseForm>
      </Form>

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('save-changes')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('confirm-new-search')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmNewSearchWithNotSavedBudgets}
            >
              {t('save')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
