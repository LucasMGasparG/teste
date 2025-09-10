import Link from 'next/link';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import { BasePage } from '../../_components/base-page';
import { CompaniesTable } from './_components/Table';

export const metadata = {
  title: 'Gerenciar empresas | Chat2Desk Brasil',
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
              <BreadcrumbLink asChild>
                <Link href="/support/companies">Empresas</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Gerenciar empresas</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Aqui você pode gerenciar todas as empresas, atualizar dados, excluir,
          mudar plano, etc...
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <CompaniesTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
