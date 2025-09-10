'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { ICompany } from '@/hooks/useCompanies';
import { api } from '@/lib/api';

type ICompanyApiInfoSectionProps = {
  company: ICompany;
};

type IApiInfo = {
  channels: number;
  api_calls: {
    used_this_month: number;
    left_free_requests: number;
    left_paid_requests: number;
  };
};

export function CompanyApiInfoSection({
  company,
}: ICompanyApiInfoSectionProps) {
  const [apiInfo, setApiInfo] = useState<IApiInfo>();
  const [errorCode, setErrorCode] = useState();
  const [isLoading, setIsLoading] = useState(true);

  async function requestApiInfoData() {
    try {
      setIsLoading(true);

      const response = await api.get(`/companies/api-info/${company.token}`);

      setApiInfo(response.data);

      setErrorCode(undefined);
    } catch (error) {
      setErrorCode(error.response?.data?.code ?? 'INTERNAL_SERVER_ERROR');

      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao buscar dados da API',
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void requestApiInfoData();
  }, []);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h1 className="text-secondary-foreground text-xl font-medium">API</h1>

        <Button
          type="button"
          onClick={requestApiInfoData}
          isLoading={isLoading}
        >
          Atualizar dados
        </Button>
      </div>

      <hr className="border-border mt-2 mb-4" />

      {errorCode && (
        <AlertDestructive title="Ocorreu um erro">
          Erro ao buscar os dados API para a sua empresa
          <br />
          <br />
          Error code: {errorCode}
        </AlertDestructive>
      )}

      {!apiInfo && !errorCode && <Loading heightFull />}

      {apiInfo && !errorCode && (
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="usedApisCalls">Chamadas APIs utilizadas</Label>
            <Input
              id="usedApisCalls"
              name="usedApisCalls"
              placeholder=""
              value={apiInfo?.api_calls.used_this_month}
              readOnly
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="usedFreeApisCalls">
              Chamadas APIs gratuitas restantes
            </Label>

            <Input
              id="usedFreeApisCalls"
              name="usedFreeApisCalls"
              placeholder=""
              value={apiInfo?.api_calls.left_free_requests}
              readOnly
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="usedPaidApisCalls">
              Chamadas APIs pagas restantes
            </Label>
            <Input
              id="usedPaidApisCalls"
              name="usedPaidApisCalls"
              placeholder=""
              value={apiInfo?.api_calls.left_paid_requests}
              readOnly
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="totalChannels">Quantidade de canais</Label>
            <Input
              id="totalChannels"
              name="totalChannels"
              placeholder=""
              value={apiInfo?.channels}
              readOnly
            />
          </div>
        </div>
      )}
    </Card>
  );
}
