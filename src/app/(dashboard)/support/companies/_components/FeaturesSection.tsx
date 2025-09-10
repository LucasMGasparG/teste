'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { ICompany } from '@/hooks/useCompanies';
import { useTrackingServerProcess } from '@/hooks/useTrackingServerProcess';
import { api } from '@/lib/api';

type ICompanyFeaturesSectionProps = {
  company: ICompany;
};

export function CompanyFeaturesSection({
  company,
}: ICompanyFeaturesSectionProps) {
  const { startTracking } = useTrackingServerProcess();
  const [inProgress, setInProgress] = useState(false);

  async function handleActiveImportClients(checked: boolean) {
    if (checked) {
      try {
        setInProgress(true);

        startTracking('Importação de clientes');

        await api.post('/contacts/get-contact-from-c2d-and-send-to-queue', {
          companyToken: company.token,
        });

        toast.success(
          'Importação de clientes iniciada...\n\nEsta ação pode demorar alguns minutos, iremos te notificar quando a importação terminar',
        );
      } catch (error) {
        const { code } = error.response.data;

        const message = apiErrorHandler({
          errorCode: code,
          defaultErrorMessage: 'Erro ao ativar importação de clientes',
        });

        toast.error(message);
      }
    } else {
      toast.error(
        'Não é possível desativar esta opção, se estiver com problema contate o desenvolvimento',
      );
    }
  }

  return (
    <Card>
      <h1 className="text-secondary-foreground text-xl font-medium">
        Funcionalidades
      </h1>

      <hr className="mt mb-4" />

      <div className="flex flex-wrap gap-4">
        <div className="flex gap-2">
          <Switch
            id="importedClients"
            checked={company.importedClients}
            onCheckedChange={handleActiveImportClients}
            disabled={inProgress}
          />
          <Label htmlFor="importedClients">
            Importar clientes dos russos para nossa base
          </Label>
        </div>
      </div>
    </Card>
  );
}
