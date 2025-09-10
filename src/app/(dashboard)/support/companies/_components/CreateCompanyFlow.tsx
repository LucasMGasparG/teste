'use client';

import { useState } from 'react';

import { ImportCompanyForm } from './ImportForm';
import { ValidateCompanyForm } from './ValidateForm';

type ICompany = {
  name: string;
  email: string;
  token: string;
};

export function CreateCompanyFlow() {
  const [company, setCompany] = useState<ICompany>();

  return company ? (
    <ImportCompanyForm company={company} />
  ) : (
    <ValidateCompanyForm onValidate={setCompany} />
  );
}
