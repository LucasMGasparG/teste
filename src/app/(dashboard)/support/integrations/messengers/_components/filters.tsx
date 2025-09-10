import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Combobox } from '@/components/ui/combobox';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { messengersLogo } from '@/constants/messengers-logo';
import { ICompany } from '@/hooks/useCompanies';
import { IMessengerFilter } from '@/hooks/useMessengers';
import { api } from '@/lib/api';

type IProps = {
  disabled: boolean;
};

export function MessengersFilters({ disabled }: IProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const [companies, setCompanies] = useState<ICompany[]>([]);

  const params = useMemo(
    () => new URLSearchParams(searchParams.toString()),
    [searchParams],
  );

  function handleChangeFilter(key: string, value?: string | boolean | number) {
    if (params.get(key) === value) return;

    params.set('page', '1');

    if (value) {
      params.set(key, value.toString());
    } else {
      params.delete(key);
    }

    router.push(`?${params.toString()}`);
  }

  function handleResetFilters() {
    router.push(window.location.pathname);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  const hasFilter = Object.values(IMessengerFilter).some(
    key => !!searchParams.get(key),
  );

  const searchDebounce = useDebouncedCallback((value: string) => {
    if (value.trim() !== '') {
      params.set(IMessengerFilter.Search, value);
    } else {
      params.delete(IMessengerFilter.Search);
    }

    router.push(`?${params.toString()}`);
  }, 1000);

  useEffect(() => {
    void api.get('/companies').then(response => {
      setCompanies(response.data);
    });
  }, []);

  useEffect(() => {
    if (!inputRef.current) return;

    const search = params.get(IMessengerFilter.Search);

    if (search) {
      inputRef.current.value = search;
    } else {
      inputRef.current.value = '';
    }
  }, [params]);

  return (
    <Card className="my-4 gap-4 space-y-4">
      <div className="flex w-full gap-4">
        <Input
          ref={inputRef}
          autoFocus
          name="search"
          placeholder="Você pode pesquisar por nome, canal, ID"
          disabled={disabled && !hasFilter}
          defaultValue={params.get(IMessengerFilter.Search) ?? undefined}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button
          type="button"
          disabled={!hasFilter}
          onClick={handleResetFilters}
        >
          Resetar filtros
        </Button>
      </div>

      <Separator />

      <div className="flex flex-wrap gap-4">
        <Combobox
          disabled={disabled && !hasFilter}
          key={searchParams.toString() + 'isActive'}
          onSelect={value =>
            handleChangeFilter(IMessengerFilter.IsActive, value)
          }
          defaultValue={
            searchParams.get(IMessengerFilter.IsActive) ?? undefined
          }
          placeholder="Exibir todas as integrações"
          options={[
            { label: 'Exibir todas as integrações', value: undefined },
            { label: 'Exibir apenas integrações ativas', value: 'true' },
            { label: 'Exibir apenas integrações inativas', value: 'false' },
          ]}
        />

        <Combobox
          disabled={disabled && !hasFilter}
          key={searchParams.toString() + 'companyId'}
          onSelect={value =>
            handleChangeFilter(IMessengerFilter.CompanyId, value)
          }
          defaultValue={
            searchParams.get(IMessengerFilter.CompanyId) ?? undefined
          }
          placeholder="Todas as empresas"
          options={companies.map(company => ({
            value: company.id,
            label: company.name,
          }))}
        />

        <Combobox
          disabled={disabled && !hasFilter}
          key={searchParams.toString() + 'messenger'}
          onSelect={value =>
            handleChangeFilter(IMessengerFilter.Messenger, value)
          }
          defaultValue={
            searchParams.get(IMessengerFilter.Messenger) ?? undefined
          }
          placeholder="Todos os mensageiros"
          options={Object.entries(messengersLogo).map(([key, messenger]) => ({
            value: key,
            label: messenger.title,
          }))}
        />
      </div>
    </Card>
  );
}
