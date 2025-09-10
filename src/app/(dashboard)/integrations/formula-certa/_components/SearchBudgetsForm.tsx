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

type ISearchBudgetsFormProps = {
  branches: IBranch[];
};

type IFormValues = {
  branchId: string;
  budgetNumber: string;
};

export function SearchBudgetsForm({ branches }: ISearchBudgetsFormProps) {
  const t = useTranslations('FormulaCertaPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formValidationSchema = z.object({
    branchId: z.string().min(1, t('select-branch')),
    budgetNumber: z.string().min(1, t('enter-budget-number')),
  });

  const { onSearchBudgets, budgetsState, resetBudgets } =
    useFormulaCertaContext();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const form = useForm<IFormValues>({
    resolver: zodResolver(formValidationSchema),
    defaultValues: {
      branchId: '',
      budgetNumber: '',
    },
  });

  function handleConfirmNewSearchWithNotSavedBudgets() {
    resetBudgets();
    setModalIsOpen(false);
  }

  const handleSearchBudgets: SubmitHandler<IFormValues> = async values => {
    try {
      if (budgetsState === 'not-saved') {
        setModalIsOpen(true);

        return;
      }

      onSearchBudgets(undefined);

      const response = await api.post(
        '/external/formula-certa/budgets',
        values,
      );

      const { budgets } = response.data;

      toast.success(t('found-budgets', { count: budgets.length }));

      onSearchBudgets(response.data);

      form.reset();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response.data.code,
        defaultErrorMessage: t('fetch-budgets-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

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
            name="budgetNumber"
            label={t('budget-number')}
            placeholder={t('enter-budget-number')}
          />

          <Button
            ref={buttonRef}
            className="w-full"
            type="submit"
            isLoading={form.formState.isSubmitting}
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
              {t('confirm-button')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
