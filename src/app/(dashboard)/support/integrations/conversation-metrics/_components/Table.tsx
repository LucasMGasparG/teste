'use client';

import { Trash } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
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
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useConversationMetrics } from '@/hooks/useConversationMetrics';
import { cmApi } from '@/lib/cmApi';
import { queryClient } from '@/lib/queryClient';

const registersPerPage = 10;

export function ConversationMetricsTable() {
  const [search, setSearch] = useState<string>();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [companyIdToDelete, setCompanyIdToDelete] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const { data, isLoading, isFetching, refetch, isStale, error } =
    useConversationMetrics({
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
    try {
      await cmApi.delete(`/companies/delete/${companyIdToDelete}`);

      toast.success('Empresa deletada com sucesso');

      setCompanyIdToDelete(undefined);

      setModalIsOpen(false);

      await queryClient.invalidateQueries(['conversation-metrics']);
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response.data.code,
        defaultErrorMessage: 'Erro ao deletar empresa',
      });

      toast.error(message);
    }
  }

  if (error) {
    return (
      <>
        <AlertDestructive title="Erro">
          Erro ao buscar empresas
          {error.response?.data.code}
        </AlertDestructive>

        <Button
          className="mx-auto mt-4 block"
          onClick={() => refetch()}
          type="button"
          isLoading={isFetching}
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
      {isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <div className="mt-5 mb-5 grid w-full grid-cols-[1fr_auto_auto] items-center gap-4">
        <form className="flex-1">
          <Input
            name="search"
            autoFocus
            placeholder="Você pode pesquisar por nome da empresa"
            disabled={companies.length === 0 && !search}
            defaultValue={search}
            onChange={event => searchDebounce(event.target.value)}
          />
        </form>

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          Atualizar dados
        </Button>

        <Link href="/support/integrations/conversation-metrics/create">
          <Button className="w-fit min-w-[150px]" type="button">
            Criar
          </Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="mb-5 w-full overflow-x-auto pb-2">
          {companies.length > 0 && (
            <Table>
              <TableCaption>
                Uma lista de todas as integrações com as métricas de conversação
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map(company => (
                  <TableRow key={company.id}>
                    <TableCell>{company.id}</TableCell>
                    <TableCell>{company.companyName}</TableCell>
                    <TableCell>{company.adminEmail}</TableCell>
                    <TableCell>
                      <ButtonIcon
                        variant="destructive"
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
              Deseja realmente deletar esta empresa?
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
