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

import { CreateFormulaCertaForm } from '../_components/CreateForm';

export const metadata = {
  title: 'Criar integração com a Pharmapele | Chat2Desk Brasil',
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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/support/integrations/formula-certa/create">
                  Criar
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Criar integração</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você criar uma nova integração, escolhendo uma empresa para
            integrar com a Pharmapele
          </BasePage.HeaderDescription>

          <Link href="/support/integrations/formula-certa">
            <Button type="button">Voltar</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateFormulaCertaForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
