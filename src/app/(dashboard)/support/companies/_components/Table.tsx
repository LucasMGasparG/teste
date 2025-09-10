'use client';

import { Edit } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

import { Pagination } from '@/components/common/Pagination';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useCompanies } from '@/hooks/useCompanies';

const registersPerPage = 10;

export function CompaniesTable() {
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;

  const {
    query: { data, isLoading, isFetching, refetch, isStale, error },
  } = useCompanies({
    page,
    take: registersPerPage,
    search,
  });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value),
    1000,
  );

  if (error) {
    return (
      <>
        <AlertDestructive title="Erro">
          Erro ao buscar empresas
          {error.response?.data.code}
        </AlertDestructive>

        <Button onClick={() => refetch()} type="button">
          Tentar novamente
        </Button>
      </>
    );
  }

  if (!data || isLoading) {
    return <Loading heightFull />;
  }

  const { companies, count } = data;

  return (
    <>
      {isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <div className="mt-5 mb-5 flex w-full gap-4">
        <Input
          name="search"
          autoFocus
          placeholder="Você pode pesquisar por nome, token e e-mail"
          disabled={companies.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          Atualizar dados
        </Button>

        <Link href="/support/companies/import">
          <Button type="button">Importar empresa</Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="mb-5 w-full overflow-x-auto pb-2">
          {companies.length > 0 ? (
            <Table>
              <TableCaption>
                Todas as empresas cadastradas em nossa base de dados
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Token</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Usuários</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map(company => (
                  <TableRow key={company.id}>
                    <TableCell>{company.name}</TableCell>
                    <TableCell>{company.token}</TableCell>
                    <TableCell>{company.email}</TableCell>
                    <TableCell>{company._count.users}</TableCell>
                    <TableCell>
                      <Link href={`/support/companies/${company.id}`}>
                        <ButtonIcon type="button" aria-label="Ver empresa">
                          <Edit />
                        </ButtonIcon>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <AlertInfo title="Sem dados">
              Não encontramos nenhuma empresa com esses parâmetros de busca
            </AlertInfo>
          )}
        </div>
      )}

      {companies.length > 0 && (
        <Pagination
          registersPerPage={registersPerPage}
          totalOfRegisters={count}
        />
      )}
    </>
  );
}
