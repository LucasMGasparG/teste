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

import { IntegrationsTable } from './_components/Table';

export const metadata = {
  title: 'Mensageiros | Chat2Desk Brasil',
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
              <BreadcrumbLink asChild>
                <Link href="/support/integrations/messengers">Mensageiros</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Gerenciar integrações</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Aqui você pode gerenciar os canais de todos os clientes que estão
          integrados com as nossas soluções de mensagens
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <IntegrationsTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
