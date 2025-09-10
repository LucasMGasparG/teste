'use client';

import { Trash } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

import { Pagination } from '@/components/common/Pagination';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { useOperatorsManagement } from '@/hooks/useOperatorsManagement';

const registersPerPage = 10;

export function OperatorsManagementTable() {
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [companyIdToDelete, setCompanyIdToDelete] = useState<string>();
  const {
    listCompanies: { data, isLoading, isFetching, refetch, isStale, error },
    deleteCompany,
  } = useOperatorsManagement({
    page,
    take: registersPerPage,
    search,
  });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value),
    1000,
  );

  function handleConfirmDeleteCompany(id: string) {
    setModalIsOpen(true);
    setCompanyIdToDelete(id);
  }

  async function handleDeleteCompany() {
    if (!companyIdToDelete) return;

    await deleteCompany.mutateAsync(companyIdToDelete);
    setModalIsOpen(false);
  }

  if (error) {
    return (
      <>
        <AlertDestructive title="Erro">
          Erro ao buscar empresas
          <br />
          {error.response?.data.code}
        </AlertDestructive>

        <Button
          className="mx-auto mt-4 block"
          onClick={() => refetch()}
          type="button"
        >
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
      {!isLoading && !isFetching && isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <div className="my-4 flex gap-4">
        <Input
          name="search"
          autoFocus
          placeholder="Você pode pesquisar por nome da empresa"
          disabled={companies.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          Atualizar dados
        </Button>

        <Link href="/support/integrations/operators-management/create">
          <Button type="button">Criar</Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="my-4 w-full">
          {companies.length > 0 && (
            <Table>
              <TableCaption>
                Uma lista de todas as empresas integradas com nossa solução de
                métricas
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Spreadsheet ID</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map(company => (
                  <TableRow key={company.id}>
                    <TableCell>{company.id}</TableCell>
                    <TableCell>{company.companyName}</TableCell>
                    <TableCell>{company.adminEmail}</TableCell>
                    <TableCell>{company.spreadSheetId}</TableCell>

                    <TableCell>
                      <ButtonIcon
                        type="button"
                        aria-label="Deletar empresa"
                        onClick={() => handleConfirmDeleteCompany(company.id)}
                      >
                        <Trash />
                      </ButtonIcon>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {companies.length === 0 && (
            <AlertInfo title="Sem dados">
              Não encontramos nenhuma empresa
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

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar empresa</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja realmente deletar esta empresa
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCompany}>
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
