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

import { CreateCompanyFlow } from '../_components/CreateCompanyFlow';

export const metadata = {
  title: 'Importar empresa | Chat2Desk Brasil',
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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/support/companies/import">Importar</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Importar empresa</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Você pode através de um token importar uma empresa com todas as sua
            configurações e operadores para operar no novo painel
          </BasePage.HeaderDescription>

          <Link href="/support/companies">
            <Button type="button">Voltar</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateCompanyFlow />
      </BasePage.Main>
    </BasePage.Root>
  );
}
