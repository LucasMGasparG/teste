import { ArrowUpRightFromSquare, Star, User } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IRating } from '@/hooks/useRatings';

type IRatingCardProps = {
  rating: IRating;
  onReply: (rating: IRating) => void;
};

export function RatingCard({ rating, onReply }: IRatingCardProps) {
  return (
    <Card>
      <p className="mb-4 text-xs">
        {new Date(rating.createdAt).toLocaleDateString('pt-br')}
      </p>

      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2">
          {rating.user ? (
            <>
              {rating.user.image ? (
                <Image
                  className="h-10 w-10 rounded-full border"
                  src={rating.user.image}
                  width={80}
                  height={80}
                  alt={`${rating.user.firstName} ${rating.user.lastName}`}
                  unoptimized
                />
              ) : (
                <div className="bg-muted border-border text-secondary-foreground flex h-10 w-10 items-center justify-center rounded-full border text-xl">
                  <User />
                </div>
              )}

              <div>
                <p className="text-secondary-foreground text-sm font-medium">{`${rating.user.firstName} ${rating.user.lastName}`}</p>
                <p className="text-muted-foreground text-xs">
                  Empresa: {rating.user.company.name}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="border-border bg-muted text-secondary-foreground flex h-10 w-10 items-center justify-center rounded-full border text-xl">
                <User />
              </div>

              <p className="text-secondary-foreground text-sm font-medium">
                Anônimo
              </p>
            </>
          )}
        </div>

        <div className="flex justify-center gap-2 text-2xl">
          <div
            aria-label="1 estrela"
            data-selected={rating.rating >= 1}
            className="text-zinc-500 data-[selected=true]:text-yellow-500"
          >
            <Star />
          </div>
          <div
            aria-label="2 estrelas"
            data-selected={rating.rating >= 2}
            className="text-zinc-500 data-[selected=true]:text-yellow-500"
          >
            <Star />
          </div>

          <div
            aria-label="3 estrelas"
            data-selected={rating.rating >= 3}
            className="text-zinc-500 data-[selected=true]:text-yellow-500"
          >
            <Star />
          </div>

          <div
            aria-label="4 estrelas"
            data-selected={rating.rating >= 4}
            className="text-zinc-500 data-[selected=true]:text-yellow-500"
          >
            <Star />
          </div>
          <div
            aria-label="5 estrelas"
            data-selected={rating.rating >= 5}
            className="text-zinc-500 data-[selected=true]:text-yellow-500"
          >
            <Star />
          </div>
        </div>
      </div>

      <hr className="bg-border mt-2 mb-4 h-px border-0" />

      <p className="text-sm">{rating.description}</p>

      {rating.user && (
        <Button
          className="ml-auto flex w-fit"
          onClick={() => onReply(rating)}
          type="button"
        >
          Responder
          <ArrowUpRightFromSquare />
        </Button>
      )}
    </Card>
  );
}
