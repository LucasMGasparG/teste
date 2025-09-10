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

import { CreateConversationMetricsForm } from '../_components/Form';

export const metadata = {
  title: 'Integrar empresa no serviço Conversation Metrics | Chat2Desk Brasil',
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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/support/integrations/conversation-metrics/create">
                  Criar
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Criar integração</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você pode integrar empresas ao nosso serviço de métricas. Após
            realizar a integração, nosso serviço irá cadastrar um webhook e
            começar a coleta de métricas imediatamente
          </BasePage.HeaderDescription>

          <Link href="/support/integrations/conversation-metrics">
            <Button type="button">Voltar</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <CreateConversationMetricsForm />
      </BasePage.Main>
    </BasePage.Root>
  );
}
