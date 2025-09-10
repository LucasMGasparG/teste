import { Button } from '@/components/ui/button';

type IPaginationItemProps = {
  onPageChange: (page: number) => void;
  page: number;
  isCurrent?: boolean;
};

export function PaginationItem({
  onPageChange,
  isCurrent = false,
  page,
}: IPaginationItemProps) {
  return (
    <Button
      data-is-current={isCurrent}
      type="button"
      onClick={() => onPageChange(page)}
      disabled={isCurrent}
    >
      {page}
    </Button>
  );
}
