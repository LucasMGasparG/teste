import { zodResolver } from '@hookform/resolvers/zod';
import { Edit, Trash } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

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
import { IFormulaCertaProduct } from '@/contexts/formulaCerta';
import { useFormulaCertaContext } from '@/hooks/useFormulaCertaContext';

type IHandleToggleSelectProductParams = {
  checked: boolean;
  id: string;
};

type IFormValues = {
  id: string;
  description: string;
  price: number;
  quantity: number;
  discount: number;
};

export function FormulaCertaProductsTable() {
  const locale = useLocale();
  const currency =
    supportedCurrencies[locale as keyof typeof supportedCurrencies];
  const t = useTranslations('FormulaCertaPage');

  const formSchemaValidation = z.object({
    id: z.string().min(1, t('id-required')),
    description: z.string().min(1, t('description-required')),
    price: z
      .string()
      .refine(value => value.length > 0, {
        message: t('price-required'),
      })
      .transform(value => Number(value)),
    quantity: z
      .string()
      .min(1, t('quantity-min'))
      .transform(value => Number(value)),
    discount: z
      .string()
      .optional()
      .transform(value => Number(value)),
  });

  const { saveProducts, searchedProducts, savedProducts, removeProduct } =
    useFormulaCertaContext();
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [formattedProducts, setFormattedProducts] = useState<
    IFormulaCertaProduct[]
  >([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<IFormulaCertaProduct>();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      description: '',
      discount: 0,
      id: '',
      price: 0,
      quantity: 0,
    },
  });

  const handleConfirmEditProduct: SubmitHandler<IFormValues> = values => {
    try {
      const discount = values.price * values.quantity * (values.discount / 100);

      const newProduct: IFormulaCertaProduct = {
        ...values,
        isEdited: true,
        total: values.price * values.quantity - discount,
        totalWithoutDiscount: values.price * values.quantity,
        discountPrice: discount,
      };

      setFormattedProducts(currentProducts => [
        ...currentProducts.filter(product => product.id !== values.id),
        newProduct,
      ]);

      toast.success(t('product-updated-success'));

      setModalIsOpen(false);
      setProductToEdit(undefined);
      form.reset();
    } catch {
      toast.error(t('update-error'));
    }
  };

  function handleToggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedProducts(formattedProducts.map(product => product.id));
    } else {
      setSelectedProducts([]);
    }
  }

  function handleSaveProducts() {
    if (selectedProducts.length > 0) {
      saveProducts(
        formattedProducts.filter(product =>
          selectedProducts.includes(product.id),
        ),
      );

      return;
    }

    toast.error(t('select-products-error'));
  }

  function handleToggleSelectProduct({
    id,
    checked,
  }: IHandleToggleSelectProductParams) {
    if (checked) {
      return setSelectedProducts(currentProduct => [...currentProduct, id]);
    }

    return setSelectedProducts(currentProduct =>
      currentProduct.filter(product => product !== id),
    );
  }

  function handleEditProduct(product: IFormulaCertaProduct) {
    setModalIsOpen(true);
    setProductToEdit(product);
  }

  useEffect(() => {
    if (searchedProducts) {
      setFormattedProducts(searchedProducts);
    } else {
      setFormattedProducts([]);
      setSelectedProducts([]);
      setProductToEdit(undefined);
    }
  }, [searchedProducts]);

  useEffect(() => {
    if (productToEdit) {
      form.setValue('id', productToEdit.id);
      form.setValue('description', productToEdit.description);
      form.setValue('price', productToEdit.price.toString() as any);
    }
  }, [productToEdit]);

  useEffect(() => {
    if (!modalIsOpen) {
      form.reset();
      setProductToEdit(undefined);
    }
  }, [modalIsOpen]);

  if (!searchedProducts || formattedProducts.length === 0) {
    return (
      <Card>
        <AlertInfo title={t('fill-form')}>{t('fill-form-message')}</AlertInfo>
      </Card>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Switch
                name="selectAllProducts"
                checked={selectedProducts.length === formattedProducts.length}
                onCheckedChange={handleToggleSelectAll}
              />
            </TableHead>
            <TableHead>{t('code')}</TableHead>
            <TableHead>{t('product')}</TableHead>
            <TableHead>{t('price')}</TableHead>
            <TableHead>{t('quantity')}</TableHead>
            <TableHead>{t('discount')}</TableHead>
            <TableHead>{t('total')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {formattedProducts.map(product => (
            <TableRow key={product.id}>
              <TableCell>
                <Switch
                  name={product.id}
                  checked={selectedProducts.includes(product.id)}
                  onCheckedChange={checked =>
                    handleToggleSelectProduct({
                      id: product.id,
                      checked,
                    })
                  }
                />
              </TableCell>
              <TableCell>{product.id}</TableCell>
              <TableCell>
                {product.description}
                <div className="flex gap-2">
                  {product.isEdited && <Badge>{t('edited')}</Badge>}

                  {savedProducts.find(element => element.id === product.id) && (
                    <Badge>{t('in-cart')}</Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {product.price.toLocaleString(locale, {
                  style: 'currency',
                  currency,
                })}
              </TableCell>
              <TableCell>{product.quantity}</TableCell>
              <TableCell>{`${product.discount ?? 0}%`}</TableCell>
              <TableCell>
                {(product.total ?? product.price).toLocaleString(locale, {
                  style: 'currency',
                  currency,
                })}
              </TableCell>
              <TableCell className="space-x-2">
                <ButtonIcon
                  type="button"
                  aria-label={t('edit-product')}
                  onClick={() => handleEditProduct(product)}
                >
                  <Edit />
                </ButtonIcon>
                <ButtonIcon
                  variant="destructive"
                  type="button"
                  aria-label={t('remove-product')}
                  onClick={() => removeProduct(product.id)}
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
        onClick={handleSaveProducts}
        disabled={selectedProducts.length === 0}
      >
        {t('save-products')}
      </Button>

      <Dialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <DialogContent>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(handleConfirmEditProduct)}
            >
              <DialogHeader>
                <DialogTitle>{t('edit-product')}</DialogTitle>
              </DialogHeader>

              <FormInput
                form={form}
                name="id"
                placeholder=""
                label={t('id')}
                readOnly
              />

              <FormInput
                form={form}
                name="description"
                label={t('product')}
                placeholder={t('product-placeholder')}
              />

              <FormInput
                form={form}
                name="price"
                label={t('price')}
                placeholder={t('price-placeholder')}
              />

              <FormInput
                form={form}
                name="quantity"
                label={t('quantity')}
                type="number"
                placeholder={t('quantity-placeholder')}
                min={1}
                defaultValue={1}
              />

              <FormInput
                form={form}
                name="discount"
                label={t('discount')}
                type="number"
                min={0}
                placeholder={t('discount-placeholder')}
              />

              <DialogFooter>
                <Button type="submit" isLoading={form.formState.isSubmitting}>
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
