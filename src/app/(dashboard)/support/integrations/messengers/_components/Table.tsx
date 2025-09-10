'use client';

import { Edit } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Pagination } from '@/components/common/Pagination';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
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
import {
  IMessengerFilter,
  IMessengerType,
  useMessengers,
} from '@/hooks/useMessengers';

import { MessengersFilters } from './filters';

const registersPerPage = 10;

export function IntegrationsTable() {
  const searchParams = useSearchParams();

  const params = new URLSearchParams(searchParams);

  const {
    getMessengers: { data, isLoading, isFetching, refetch, isStale, error },
  } = useMessengers({
    page: Number(params.get('page')) || 1,
    take: registersPerPage,
    companyId: params.get(IMessengerFilter.CompanyId) ?? undefined,
    messenger: (params.get(IMessengerFilter.Messenger) ??
      undefined) as IMessengerType,
    search: params.get(IMessengerFilter.Search) ?? undefined,
    isActive:
      params.get(IMessengerFilter.IsActive) !== null
        ? params.get(IMessengerFilter.IsActive) === 'true'
        : undefined,
    isAdmin: true,
  });

  const showLoading = isLoading;

  const { integrations, count } = data ?? {};

  return (
    <>
      <div className="mb-4 flex w-full justify-end gap-4">
        <Button isLoading={isFetching} onClick={() => refetch()} type="button">
          {error ? 'Tentar novamente' : 'Atualizar dados'}
        </Button>

        <Link href="/support/integrations/messengers/create">
          <Button type="button">Criar</Button>
        </Link>
      </div>

      {!isLoading && !isFetching && !error && isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <MessengersFilters disabled={integrations?.length === 0} />

      {showLoading && <Loading heightFull />}

      {!showLoading && error && (
        <AlertDestructive title="Erro">
          Erro ao buscar integrações
          <br />
          <br />
          Error code: {error.response?.data.code}
          <br />
          Trace ID: {error.response?.data.traceId}
        </AlertDestructive>
      )}

      {!error && !showLoading && (
        <div className="mb-4 w-full space-y-4 overflow-x-auto">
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
                        href={`/support/integrations/messengers/${integration.type.replace(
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
