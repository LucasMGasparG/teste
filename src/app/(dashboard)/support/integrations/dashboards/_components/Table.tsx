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
import { useDashboards } from '@/hooks/useDashboards';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

const registersPerPage = 10;

export function DashboardsTable() {
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [dashboardIdToDelete, setDashboardIdToDelete] = useState<string>();
  const { data, isLoading, isFetching, refetch, isStale, error } =
    useDashboards({
      page,
      take: registersPerPage,
      search,
    });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value),
    1000,
  );

  function handleConfirmDeleteDashboard(id: string) {
    setModalIsOpen(true);
    setDashboardIdToDelete(id);
  }

  async function handleDeleteDashboard() {
    try {
      await api.delete(`/external/dashboards/${dashboardIdToDelete}`);

      toast.success('Dashboard deletado com sucesso');

      setDashboardIdToDelete(undefined);

      await queryClient.invalidateQueries(['dashboards']);

      setModalIsOpen(false);
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response.data.code,
        defaultErrorMessage: 'Erro ao deletar dashboard',
      });

      toast.error(message);
    }
  }

  if (error) {
    return (
      <>
        <AlertDestructive title="Erro">
          Erro ao buscar dashboards
        </AlertDestructive>

        <Button
          onClick={() => refetch()}
          className="mx-auto mt-4 block"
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

  const { dashboards, count } = data;

  return (
    <>
      {isStale && (
        <AlertWarning title="Informações obsoletas">
          <p>As informações abaixo estão obsoletas, por favor atualize!!!</p>
        </AlertWarning>
      )}

      <div className="my-4 flex gap-4">
        <Input
          name="search"
          autoFocus
          placeholder="Você pode pesquisar por nome da empresa, nome ou URL do dashboard"
          disabled={dashboards.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button onClick={() => refetch()} type="button">
          Atualizar dados
        </Button>

        <Link href="/support/integrations/dashboards/create">
          <Button type="button">Criar</Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="mb-4 w-full">
          {dashboards.length > 0 && (
            <Table>
              <TableCaption>
                Uma lista de todas as integrações com os Dashboards
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboards.map(dashboard => (
                  <TableRow key={dashboard.id}>
                    <TableCell>{dashboard.company.name}</TableCell>
                    <TableCell>{dashboard.name}</TableCell>
                    <TableCell>{dashboard.url}</TableCell>
                    <TableCell>
                      {new Date(dashboard.createdAt).toLocaleDateString(
                        'pt-br',
                      )}
                    </TableCell>
                    <TableCell>
                      <ButtonIcon
                        variant="destructive"
                        aria-label="Deletar dashboard"
                        onClick={() =>
                          handleConfirmDeleteDashboard(dashboard.id)
                        }
                      >
                        <Trash />
                      </ButtonIcon>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {dashboards.length === 0 && (
            <AlertInfo title="Sem dados">
              Não encontramos nenhum dashboard
            </AlertInfo>
          )}
        </div>
      )}

      {dashboards.length > 0 && (
        <Pagination
          registersPerPage={registersPerPage}
          totalOfRegisters={count}
        />
      )}

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar dashboard?</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja realmente deletar este dashboard?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDashboard}>
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
