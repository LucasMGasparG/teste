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

import { CreateDashboardForm } from '../_components/Form';

export const metadata = {
  title: 'Criar integração com Dashboards externos | Chat2Desk Brasil',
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
                <Link href="/support/integrations/dashboards">Dashboards</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbLink asChild>
              <Link href="/support/integrations/dashboards/create">Criar</Link>
            </BreadcrumbLink>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Criar integração</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você pode integrar dashboards externos, como gráficos criados
            utilizando o Google LookerStudio, entre outros, tudo através de um
            iFrame
          </BasePage.HeaderDescription>

          <Link href="/support/integrations/dashboards">
            <BasePage.HeaderBackButton>Voltar</BasePage.HeaderBackButton>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateDashboardForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
