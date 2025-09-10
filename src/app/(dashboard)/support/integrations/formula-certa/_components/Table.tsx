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
import { useFormulaCerta } from '@/hooks/useFormulaCerta';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';

const registersPerPage = 10;

export function FormulaCertaTable() {
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [integrationIdToDelete, setIntegrationIdToDelete] = useState<string>();

  const { data, isLoading, isFetching, refetch, isStale, error } =
    useFormulaCerta({
      page,
      take: registersPerPage,
      search,
    });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value),
    1000,
  );

  function handleConfirmDeleteIntegration(id: string) {
    setModalIsOpen(true);
    setIntegrationIdToDelete(id);
  }

  function handleDeleteIntegration() {
    toast.promise(
      api.delete(`/external/formula-certa/${integrationIdToDelete}`),
      {
        loading: 'Deletando integração...',
        success: async () => {
          setIntegrationIdToDelete(undefined);

          await queryClient.invalidateQueries(['formula_certa']);

          return 'Integração deletada com sucesso';
        },
        error: err => {
          const message = apiErrorHandler({
            errorCode: err.response?.data?.code,
            defaultErrorMessage: 'Erro ao deletar integração',
          });

          return message;
        },
      },
    );
  }

  if (error) {
    return (
      <>
        <AlertDestructive title="Erro">
          Erro ao buscar integrações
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

  const { integrations, count } = data;

  return (
    <>
      {!isLoading && !isFetching && isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <div className="mt-5 mb-5 flex w-full gap-4">
        <Input
          name="search"
          autoFocus
          placeholder="Você pode pesquisar por nome da empresa e ID do franqueado"
          disabled={integrations.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          Atualizar dados
        </Button>

        <Link href="/support/integrations/formula-certa/create">
          <Button type="button">Criar</Button>
        </Link>
      </div>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <div className="mb-5 w-full overflow-x-auto pb-2">
          {integrations.length > 0 && (
            <Table>
              <TableCaption>
                Lista de todas as empresas integradas com nossa solução da
                Pharmapele (Fórmula Certa)
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Empresa</TableHead>
                  <TableHead>ID do franqueado</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {integrations.map(integration => (
                  <TableRow key={integration.id}>
                    <TableCell>{integration.company.name}</TableCell>
                    <TableCell>{integration.franchiseeId}</TableCell>
                    <TableCell>
                      {new Date(integration.createdAt).toLocaleDateString(
                        'pt-br',
                      )}
                    </TableCell>

                    <TableCell>
                      <ButtonIcon
                        variant="destructive"
                        type="button"
                        aria-label="Deletar integração"
                        onClick={() =>
                          handleConfirmDeleteIntegration(integration.companyId)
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

          {integrations.length === 0 && (
            <AlertInfo title="Sem dados">
              Não encontramos nenhuma integração
            </AlertInfo>
          )}
        </div>
      )}

      {integrations.length > 0 && (
        <Pagination
          registersPerPage={registersPerPage}
          totalOfRegisters={count}
        />
      )}

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar integração</AlertDialogTitle>
            <AlertDialogDescription>
              Você deseja realmente deletar esta integração? Esta ação não
              poderá ser desfeita!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteIntegration}>
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
