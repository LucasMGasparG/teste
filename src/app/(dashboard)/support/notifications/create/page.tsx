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

import { CreateNotificationsForm } from '../_components/CreateForm';

export const metadata = {
  title: 'Criar notificação | Chat2Desk Brasil',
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
              <BreadcrumbPage>Notificações</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/support/notifications/create">Criar</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Criar notificação</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Aqui, você pode criar notificações selecionando uma ou mais empresas
          ou criando uma notificação global. Notificações em destaque aparecerão
          para os clientes, sobrepondo-se à tela
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <CreateNotificationsForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
