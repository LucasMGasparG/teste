import { cookies as NextCookies } from 'next/headers';

import { ICompany } from '@/hooks/useCompanies';
import { api } from '@/lib/api';

import { CompanyApiInfoSection } from './ApiInfoSection';
import { CompanyFeaturesSection } from './FeaturesSection';
import { CompanyInfoSection } from './InfoSection';
import { CompanyTriggersSection } from './TriggersSection';
import { CompanyWebhooksSection } from './WebhooksSection';

type ICompanyFetchDataProps = {
  companyId: string;
};

export async function CompanyFetchData({ companyId }: ICompanyFetchDataProps) {
  const cookies = await NextCookies();

  const token = cookies.get('c2dbr.token')?.value;
  const authKey = cookies.get('c2dbr.authKey')?.value;

  const response = await api.get<ICompany>(`/companies/${companyId}`, {
    headers: {
      Authorization: `Bearer ${token}@${authKey}`,
    },
  });

  const company = response.data;

  return (
    <div className="space-y-4">
      <CompanyInfoSection company={company} />
      <CompanyApiInfoSection company={company} />
      <CompanyFeaturesSection company={company} />
      <CompanyTriggersSection companyId={company.id} />
      <CompanyWebhooksSection companyId={company.id} />
    </div>
  );
}
