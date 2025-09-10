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

import { FormulaCertaTable } from './_components/Table';

export const metadata = {
  title: 'Integrações da Pharmapele | Chat2Desk Brasil',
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
                <Link href="/support/integrations/formula-certa">
                  Pharmapele
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Gerenciar integrações</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Aqui você pode gerenciar as empresas que possuem integração com o
          Pharmapele
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <FormulaCertaTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
