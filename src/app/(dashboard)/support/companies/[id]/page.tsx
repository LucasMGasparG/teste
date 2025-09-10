import { Metadata } from 'next';
import { cookies as NextCookies } from 'next/headers';
import Link from 'next/link';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { BasePage } from '@/app/(dashboard)/_components/base-page';
import { ErrorBoundaryFallback } from '@/components/ErrorBoundaryFallback';
import { Loading } from '@/components/Loading';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

import { CompanyFetchData } from '../_components/FetchData';

type IUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

type ICompany = {
  id: string;
  name: string;
  token: string;
  email: string;
  users: IUser[];
};

type IPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata(props: IPageProps): Promise<Metadata> {
  const params = await props.params;
  const cookies = await NextCookies();

  const token = cookies.get('c2dbr.token');

  const response = await api.get<ICompany>(`/companies/${params.id}`, {
    headers: {
      Authorization: `Bearer ${token?.value}`,
    },
  });

  const company = response.data;

  return {
    title: `${company.name} | Chat2Desk Brasil`,
  };
}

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
              <BreadcrumbLink href="/support/companies">
                Empresas
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={`/support/companies/${params.id}`}>
                Detalhes
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <BasePage.HeaderTitle>Detalhes da empresa</BasePage.HeaderTitle>

        <div className="flex items-end justify-between">
          <BasePage.HeaderDescription>
            Aqui você pode gerenciar esta empresa, e também acompanhar algumas
            informações importantes, como &quot;API Calls&quot;, status, etc...
          </BasePage.HeaderDescription>

          <Link href="/support/companies">
            <Button type="button">Voltar</Button>
          </Link>
        </div>
      </BasePage.Header>

      <BasePage.Main>
        <ErrorBoundary FallbackComponent={ErrorBoundaryFallback}>
          <Suspense fallback={<Loading heightFull />}>
            <CompanyFetchData companyId={params.id} />
          </Suspense>
        </ErrorBoundary>
      </BasePage.Main>
    </BasePage.Root>
  );
}
