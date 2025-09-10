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

import { CreateIntegrationForm } from '../_components/CreateForm';

export const metadata = {
  title: 'Criar mensageiro | Chat2Desk Brasil',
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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/support/integrations/messengers/create">
                  Criar
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Criar mensageiro</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você criar uma nova integração, escolhendo uma empresa e um
            canal para integrar com uma de nossas soluções de mensageria
            disponívels
          </BasePage.HeaderDescription>

          <Link href="/support/integrations/messengers">
            <BasePage.HeaderBackButton>Voltar</BasePage.HeaderBackButton>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateIntegrationForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
