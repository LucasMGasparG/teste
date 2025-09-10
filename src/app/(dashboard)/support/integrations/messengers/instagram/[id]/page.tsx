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

import { InstagramIntegration } from '../_components/Integration';

type IPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const metadata = {
  title: 'Detalhes da integração - Instagram | Chat2Desk Brasil',
};

export default async function Page(props: IPageProps) {
  const params = await props.params;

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
                <Link
                  href={`/support/integrations/messengers/instagram/${params.id}`}
                >
                  Instagram
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Detalhes da integração</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você pode configurar e acompanhar os dados da integração, como
            logs dos erros, acompanhar as filas, limpeza de cache, deletar
            integração, etc...
          </BasePage.HeaderDescription>

          <Link href="/support/integrations/messengers">
            <BasePage.HeaderBackButton>Voltar</BasePage.HeaderBackButton>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <InstagramIntegration id={params.id} />
      </BasePage.Main>
    </BasePage.Root>
  );
}
