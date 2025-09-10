import { Edit, Trash } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import {
  FieldValues,
  SubmitHandler,
  useFieldArray,
  useForm,
} from 'react-hook-form';
import { toast } from 'sonner';

import { AlertInfo } from '@/components/ui/alert-info';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { supportedCurrencies } from '@/constants/supportedCurrencies';
import { IFormulaCertaBudgetContent } from '@/contexts/formulaCerta';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';

type IHandleToggleSelectBudgetParams = {
  checked: boolean;
  id: string;
};

export function FormulaCertaBudgetsTable() {
  const locale = useLocale();
  const currency =
    supportedCurrencies[locale as keyof typeof supportedCurrencies];
  const t = useTranslations('FormulaCertaPage');

  const { saveBudgets, searchedBudgetsData, savedBudgets, removeBudget } =
    useFormulaCertaContext();

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedBudgets, setSelectedBudgets] = useState<string[]>([]);
  const [formattedBudgets, setFormattedBudgets] = useState<
    IFormulaCertaBudgetContent[]
  >([]);
  const [budgetToEdit, setBudgetToEdit] =
    useState<IFormulaCertaBudgetContent>();

  const form = useForm();
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  function handleToggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedBudgets(formattedBudgets.map(budget => budget.id));
    } else {
      setSelectedBudgets([]);
    }
  }

  const handleSaveEditedBudgetItems: SubmitHandler<FieldValues> = values => {
    if (!budgetToEdit) {
      toast.error(t('edit-items-error'));

      return;
    }

    const newBudget: IFormulaCertaBudgetContent = {
      ...budgetToEdit,
      isEdited: true,
      items: budgetToEdit?.items.map((item, index) => ({
        ...item,
        editedDescription: values.items[index].value,
      })),
    };

    setFormattedBudgets(currentBudgets =>
      [
        ...currentBudgets.filter(budget => budget.id !== budgetToEdit?.id),
        newBudget,
      ].sort((a, b) => a.id.localeCompare(b.id)),
    );

    toast.success(t('items-edited-success'));

    setModalIsOpen(false);
  };

  function handleEditBudget(budget: IFormulaCertaBudgetContent) {
    setBudgetToEdit(budget);
    setModalIsOpen(true);
  }

  function handleSaveBudgets() {
    if (selectedBudgets.length > 0) {
      saveBudgets(
        formattedBudgets.filter(budget => selectedBudgets.includes(budget.id)),
      );

      return;
    }

    toast.error(t('select-budget-error'));
  }

  function handleToggleSelectBudget({
    id,
    checked,
  }: IHandleToggleSelectBudgetParams) {
    if (checked) {
      setSelectedBudgets(currentBudgets => [...currentBudgets, id]);
    } else {
      setSelectedBudgets(currentBudgets =>
        currentBudgets.filter(budget => budget !== id),
      );
    }
  }

  useEffect(() => {
    if (budgetToEdit) {
      budgetToEdit.items.forEach(item => {
        append(
          item.editedDescription ??
            `${item.description} ${item.quantity} ${item.unit}`,
        );
      });
    }
  }, [budgetToEdit]);

  useEffect(() => {
    if (!modalIsOpen) {
      remove();
      setBudgetToEdit(undefined);
    }
  }, [modalIsOpen]);

  useEffect(() => {
    if (searchedBudgetsData) {
      setFormattedBudgets(searchedBudgetsData.budgets);
    } else {
      setFormattedBudgets([]);
      setSelectedBudgets([]);
      setBudgetToEdit(undefined);
      form.reset();
    }
  }, [searchedBudgetsData]);

  if (!searchedBudgetsData || formattedBudgets.length === 0) {
    return (
      <Card>
        <AlertInfo title={t('fill-forms')}>{t('fill-forms-message')}</AlertInfo>
      </Card>
    );
  }

  const { metadata } = searchedBudgetsData;

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Switch
                className="border-border border-2"
                name="selectAllBudgets"
                onCheckedChange={handleToggleSelectAll}
                checked={selectedBudgets.length === formattedBudgets.length}
              />
            </TableHead>
            <TableHead>{t('budget-number')}</TableHead>
            <TableHead>{t('date')}</TableHead>
            <TableHead>{t('items')}</TableHead>
            <TableHead>{t('value')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {formattedBudgets.map(budget => (
            <TableRow key={budget.id}>
              <TableCell>
                <Switch
                  name={budget.id}
                  checked={selectedBudgets.includes(budget.id)}
                  onCheckedChange={checked =>
                    handleToggleSelectBudget({
                      id: budget.id,
                      checked,
                    })
                  }
                />
              </TableCell>
              <TableCell>
                <div className="ml-4 flex items-center gap-2">
                  {budget.id}
                  {budget.isEdited && <Badge>{t('edited')}</Badge>}
                  {savedBudgets.find(element => element.id === budget.id) && (
                    <Badge>{t('in-cart')}</Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>{metadata.date}</TableCell>
              <TableCell>{budget.items.length}</TableCell>
              <TableCell>
                {budget.value.toLocaleString(locale, {
                  style: 'currency',
                  currency,
                })}
              </TableCell>

              <TableCell className="space-x-2">
                <ButtonIcon
                  type="button"
                  aria-label={t('edit-items')}
                  onClick={() => handleEditBudget(budget)}
                >
                  <Edit />
                </ButtonIcon>
                <ButtonIcon
                  variant="destructive"
                  type="button"
                  onClick={() => removeBudget(budget.id)}
                >
                  <Trash />
                </ButtonIcon>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Button
        className="ml-auto block"
        type="button"
        disabled={selectedBudgets.length === 0}
        onClick={handleSaveBudgets}
      >
        {t('save-budgets')}
      </Button>

      <Dialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <DialogContent>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(handleSaveEditedBudgetItems)}
            >
              <DialogHeader>
                <DialogTitle>{t('edit-items-budget')}</DialogTitle>
              </DialogHeader>

              <div className="mb-4 grid grid-cols-2 gap-4">
                {fields.map((field, index) => {
                  const { description, quantity, unit, editedDescription } =
                    budgetToEdit?.items[index] ?? {};

                  return (
                    <FormInput
                      key={field.id}
                      form={form}
                      name={`items.${index}.value`}
                      label={`${t('item')}: ${description} ${quantity} ${unit}`}
                      placeholder={t('description-placeholder')}
                      defaultValue={
                        editedDescription ??
                        `${description} ${quantity} ${unit}`
                      }
                    />
                  );
                })}
              </div>

              <DialogFooter>
                <Button isLoading={form.formState.isSubmitting} type="submit">
                  {t('save')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
