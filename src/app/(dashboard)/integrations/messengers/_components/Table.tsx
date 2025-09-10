'use client';

import { Edit } from 'lucide-react';
import Image from 'next/image';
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
import { messengersLogo } from '@/constants/messengers-logo';
import { useMessengers } from '@/hooks/useMessengers';

const registersPerPage = 10;

export function ClientIntegrationsTable() {
  const [search, setSearch] = useState<string>();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;

  const {
    getMessengers: { data, isLoading, isFetching, refetch, isStale, error },
  } = useMessengers({
    page,
    take: registersPerPage,
    search,
    isAdmin: false,
  });

  const searchDebounce = useDebouncedCallback(
    (value: string) => setSearch(value),
    1000,
  );

  const showLoading = isLoading || isFetching;

  const { integrations, count } = data ?? {};

  return (
    <>
      {!isLoading && !isFetching && !error && isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <div className="my-4 flex w-full gap-4">
        <Input
          name="search"
          autoFocus
          placeholder="Você pode pesquisar por nome, canal, ID"
          disabled={integrations?.length === 0 && !search}
          defaultValue={search}
          onChange={event => searchDebounce(event.target.value)}
        />

        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          Atualizar dados
        </Button>
      </div>

      {showLoading && <Loading heightFull />}

      {!showLoading && error && (
        <>
          <AlertDestructive title="Erro">
            Erro ao buscar integrações
            <br />
            <br />
            Error code: {error.response?.data.code}
            <br />
            Trace ID: {error.response?.data.traceId}
          </AlertDestructive>

          <Button
            className="mx-auto mt-4 block"
            onClick={() => refetch()}
            type="button"
          >
            Tentar novamente
          </Button>
        </>
      )}

      {!error && !showLoading && (
        <div className="mb-5 w-full overflow-x-auto pb-2">
          {integrations && integrations.length > 0 && (
            <Table>
              <TableCaption>
                Lista de todos os canais integrados com nossos mensageiros
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Canal</TableHead>
                  <TableHead>ID externo</TableHead>
                  <TableHead>Mensageiro</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {integrations.map(integration => (
                  <TableRow key={integration.id}>
                    <TableCell>{integration.name}</TableCell>
                    <TableCell>{integration.channelId}</TableCell>
                    <TableCell>{integration.externalId}</TableCell>
                    <TableCell>
                      <Image
                        alt={messengersLogo[integration.type].title}
                        src={messengersLogo[integration.type].src}
                        width={40}
                        height={40}
                        className="mr-4 inline-block object-contain"
                        unoptimized
                      />
                      {messengersLogo[integration.type].title}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/integrations/messengers/${integration.type.replace(
                          /_/g,
                          '-',
                        )}/${integration.id}`}
                      >
                        <ButtonIcon
                          variant="secondary"
                          type="button"
                          aria-label="Ver integração"
                        >
                          <Edit />
                        </ButtonIcon>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!integrations ||
            (integrations.length === 0 && (
              <AlertInfo title="Sem dados">
                Não encontramos nenhuma integração
              </AlertInfo>
            ))}
        </div>
      )}

      {!error && integrations && integrations.length > 0 && (
        <Pagination
          registersPerPage={registersPerPage}
          totalOfRegisters={count ?? 0}
        />
      )}
    </>
  );
}
