'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';

import { FormulaCertaBudgetImage } from './BudgetImage';
import { FormulaCertaBudgetsTable } from './BudgetsTable';
import { FormulaCertaBudgetText } from './BudgetText';
import { FormulaCertaCart } from './Cart';
import { FormulaCertaProductsTable } from './ProductsTable';
import { SearchBudgetsBySellerForm } from './SearchBudgetsBySellerForm';
import { SearchBudgetsForm } from './SearchBudgetsForm';
import { SearchFormulaCertaProductsForm } from './SearchProductsForm';

type IBranch = {
  id: string;
  description: string;
};

export function FormulaCertaManager() {
  const t = useTranslations('FormulaCertaPage');

  const [branches, setBranches] = useState<IBranch[]>([]);
  const [errorCode, setErrorCode] = useState<string | null>();
  const [isLoading, setIsLoading] = useState(true);
  const [budgetsImageModalIsOpen, setBudgetsImageModalIsOpen] = useState(false);
  const [budgetsTextModalIsOpen, setBudgetsTextModalIsOpen] = useState(false);

  async function getBranches() {
    try {
      setIsLoading(true);

      const response = await api.get('/external/formula-certa/branches');

      setBranches(response.data);

      setErrorCode(null);
    } catch (error) {
      setErrorCode(error.response?.data?.code);

      toast.error(t('fetch-branches-error'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void getBranches();
  }, []);

  if (errorCode) {
    return (
      <>
        <AlertDestructive title={t('fetch-integration-error-title')}>
          {t('fetch-integration-error-description')}
          <br />
          Error code: {errorCode}
        </AlertDestructive>

        <Button
          className="mx-auto mt-4 block"
          isLoading={isLoading}
          type="button"
          onClick={getBranches}
        >
          {t('retry')}
        </Button>
      </>
    );
  }

  if (isLoading) {
    return <Loading heightFull />;
  }

  return (
    <div className="space-y-4">
      <div className="flex w-full justify-end">
        <FormulaCertaCart
          onGenerateImage={() => setBudgetsImageModalIsOpen(true)}
          onGenerateText={() => setBudgetsTextModalIsOpen(true)}
        />
      </div>

      <h1 className="text-secondary-foreground text-2xl font-medium">
        {t('search-budgets')}
      </h1>

      <Tabs defaultValue="budgets" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="budgets">{t('search-by-number')}</TabsTrigger>
          <TabsTrigger value="budgets-seller">
            {t('search-by-employees')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="budgets">
          <SearchBudgetsForm branches={branches} />
        </TabsContent>
        <TabsContent value="budgets-seller">
          <SearchBudgetsBySellerForm branches={branches} />
        </TabsContent>
      </Tabs>

      <FormulaCertaBudgetsTable />

      <Separator />

      <h1 className="text-secondary-foreground text-2xl font-medium">
        {t('search-products-retail')}
      </h1>

      <SearchFormulaCertaProductsForm />

      <FormulaCertaProductsTable />

      <FormulaCertaBudgetImage
        isOpen={budgetsImageModalIsOpen}
        onClose={() => setBudgetsImageModalIsOpen(false)}
      />

      <FormulaCertaBudgetText
        isOpen={budgetsTextModalIsOpen}
        onClose={() => setBudgetsTextModalIsOpen(false)}
      />
    </div>
  );
}
