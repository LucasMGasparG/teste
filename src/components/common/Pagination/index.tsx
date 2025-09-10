'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';

import { PaginationItem } from './Item';

type IPaginationProps = {
  totalOfRegisters: number;
  registersPerPage: number;
};

function generateArray(from: number, to: number): number[] {
  return [...new Array(to - from)]
    .map((_, index) => from + index + 1)
    .filter(page => page > 0);
}

const siblingsCount = 1;

export function Pagination({
  registersPerPage,
  totalOfRegisters,
}: IPaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const params = new URLSearchParams(searchParams);

  const t = useTranslations('PaginationComponent');

  const currentPage = Number(params.get('page')) || 1;

  const lastPage = Math.ceil(totalOfRegisters / registersPerPage);

  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === lastPage;

  const previousPages =
    currentPage > 1
      ? generateArray(currentPage - 1 - siblingsCount, currentPage - 1)
      : [];

  const minValue = Math.min(currentPage + siblingsCount, lastPage);

  const nextPages = !isLastPage ? generateArray(currentPage, minValue) : [];

  const initialRegistersCountByPage = (currentPage - 1) * registersPerPage + 1;

  const decimalRegistersPerPage =
    totalOfRegisters % registersPerPage === 0
      ? registersPerPage * currentPage
      : totalOfRegisters % registersPerPage;

  const finalRegistersCountByPage =
    initialRegistersCountByPage -
    1 +
    (isLastPage ? decimalRegistersPerPage : registersPerPage);

  function handlePageChange(page: number) {
    params.set('page', page.toString());

    router.push(`?${params.toString()}`);
  }

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-4 xl:flex-row">
      <div>
        <p>
          {`${initialRegistersCountByPage} - ${Math.min(
            finalRegistersCountByPage,
            totalOfRegisters,
          )} ${t('of')} ${totalOfRegisters} ${t('registers')}`}
        </p>
      </div>

      <div className="flex gap-8">
        <Button
          type="button"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={isFirstPage}
        >
          <ChevronLeft />
          {t('previous')}
        </Button>

        <div className="space-x-2">
          {currentPage > 1 + siblingsCount && (
            <>
              <PaginationItem onPageChange={handlePageChange} page={1} />
              {currentPage > 2 + siblingsCount && <span>...</span>}
            </>
          )}

          {previousPages.map(page => (
            <PaginationItem
              key={page}
              onPageChange={handlePageChange}
              page={page}
            />
          ))}

          <PaginationItem
            isCurrent
            onPageChange={handlePageChange}
            page={currentPage}
          />

          {nextPages.map(page => (
            <PaginationItem
              key={page}
              onPageChange={handlePageChange}
              page={page}
            />
          ))}

          {currentPage + siblingsCount < lastPage && (
            <>
              {currentPage + 1 + siblingsCount < lastPage && <span>...</span>}
              <PaginationItem onPageChange={handlePageChange} page={lastPage} />
            </>
          )}
        </div>

        <Button
          type="button"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={isLastPage}
        >
          {t('next')}
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
