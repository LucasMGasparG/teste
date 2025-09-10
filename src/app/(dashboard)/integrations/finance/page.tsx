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

import { ClientIntegrationsTable } from './_components/Table';

export const metadata = {
  title: 'Financeiro | Chat2Desk Brasil',
};

export default function Page() {
  return (
    <BasePage.Root>
      <BasePage.Header>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Integrações</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/integrations/finance">Financeiro</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Gerenciar integrações</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Cadastre e gerencie contas de pagamento (ex.: PagSeguro) para geração
          de links e integrações. Os dados são armazenados de forma segura no
          backend.
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <ClientIntegrationsTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
