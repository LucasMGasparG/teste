'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Pagination } from '@/components/common/Pagination';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertInfo } from '@/components/ui/alert-info';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IRating, useRatings } from '@/hooks/useRatings';

import { RatingCard } from './RatingCard';
import { ReplyUserFormModal } from './ReplyUserFormModal';

const registersPerPage = 10;

export function RatingsList() {
  const searchParams = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const [rate, setRate] = useState<number>();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [ratingToReply, setRatingToReply] = useState<IRating>();

  function onReply(rating: IRating) {
    setModalIsOpen(true);
    setRatingToReply(rating);
  }

  const {
    query: { data, isLoading, isStale, error, refetch, isFetching },
  } = useRatings({ page, take: registersPerPage, rating: rate });

  if (error) {
    return (
      <>
        <AlertDestructive title="Erro">
          Erro ao buscar avaliações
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

  const { ratings, count, ratingsAverage } = data;

  return (
    <div>
      {!isFetching && !isLoading && isStale && (
        <AlertWarning title="Informações obsoletas">
          As informações abaixo estão obsoletas, por favor atualize!!!
        </AlertWarning>
      )}

      <form className="my-4 flex items-center gap-4">
        <Select
          defaultValue={rate?.toString()}
          onValueChange={value => setRate(Number(value))}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Exibir avaliações com..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Exibir avaliações com...</SelectItem>
            <SelectItem value="1">1 estrela</SelectItem>
            <SelectItem value="2">2 estrela</SelectItem>
            <SelectItem value="3">3 estrela</SelectItem>
            <SelectItem value="4">4 estrela</SelectItem>
            <SelectItem value="5">5 estrela</SelectItem>
          </SelectContent>
        </Select>

        <Button
          className="w-fit px-14"
          type="button"
          isLoading={isFetching}
          onClick={() => refetch()}
        >
          Atualizar
        </Button>
      </form>

      {isFetching ? (
        <Loading heightFull />
      ) : (
        <>
          {ratings.length === 0 && (
            <AlertInfo title="Sem dados">
              Não encontramos nenhuma avaliação
            </AlertInfo>
          )}

          {ratings.length > 0 && (
            <p className="mt-8 mb-2 ml-auto w-fit">
              Total de {count} avaliações - {ratingsAverage.toFixed(1)} de 5
            </p>
          )}

          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {ratings.length > 0 &&
                ratings.map(rating => (
                  <RatingCard
                    key={rating.id}
                    rating={rating}
                    onReply={onReply}
                  />
                ))}
            </div>

            {count > 0 && (
              <Pagination
                registersPerPage={registersPerPage}
                totalOfRegisters={count}
              />
            )}
          </div>
        </>
      )}

      <ReplyUserFormModal
        isOpen={modalIsOpen}
        onClose={() => setModalIsOpen(false)}
        rating={ratingToReply}
      />
    </div>
  );
}
