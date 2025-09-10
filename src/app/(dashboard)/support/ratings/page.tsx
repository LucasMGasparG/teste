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
import { RatingsList } from './_components/RatingsList';

export const metadata = {
  title: 'Avaliações | Chat2Desk Brasil',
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
                <Link href="/support/ratings">Avaliações</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Ver avaliações</BasePage.HeaderTitle>

        <BasePage.HeaderDescription>
          Aqui, você pode visualizar todas as avaliações que os clientes
          enviaram referente a qualidade do novo painel, também é possível
          retornar um feedback para os clientes
        </BasePage.HeaderDescription>
      </BasePage.Header>

      <BasePage.Main>
        <RatingsList />
      </BasePage.Main>
    </BasePage.Root>
  );
}
