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

import { ConversationMetricsTable } from './_components/Table';

export const metadata = {
  title: 'Conversation Metrics | Chat2Desk Brasil',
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
                <Link href="/support/integrations/conversation-metrics">
                  Conversation Metrics
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Gerenciar as empresas</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Aqui você pode gerenciar as empresas integradas no nosso serviço de
          métricas. Esse serviço é responsável por monitorar e coletar as
          informações dos chats das empresas e gerar métricas
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <ConversationMetricsTable />
      </BasePage.Main>
    </BasePage.Root>
  );
}
