import Link from 'next/link';

import { BasePage } from '@/app/(dashboard)/_components/base-page';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';

import { CreateOperatorsManagementForm } from '../_components/Form';

export const metadata = {
  title: 'Integrar empresa no serviço Operators Management | Chat2Desk Brasil',
};

export default function Page() {
  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Suporte</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Integrações</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/support/integrations/operators-management">
                Operators Management
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/support/integrations/operators-management/create">
                Criar
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Criar integração</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você pode integrar empresas (somente Pharmapele) ao nosso
            serviço de métricas. Após realizar a integração, nosso serviço irá
            cadastrar um webhook e começar a coleta de métricas imediatamente
          </BasePage.HeaderDescription>

          <Link href="/support/integrations/operators-management">
            <Button type="button">Voltar</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateOperatorsManagementForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
