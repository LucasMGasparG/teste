import { zodResolver } from '@hookform/resolvers/zod';
import { Star, User } from 'lucide-react';
import Image from 'next/image';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { FormTextarea } from '@/components/ui/form-textarea';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IRating } from '@/hooks/useRatings';
import { api } from '@/lib/api';

type IReplyUserFormModalProps = {
  rating?: IRating;
  isOpen: boolean;
  onClose: () => void;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  description: z.string().min(1, 'A descrição é obrigatória'),
});

export function ReplyUserFormModal({
  isOpen,
  onClose,
  rating,
}: IReplyUserFormModalProps) {
  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      description: '',
    },
  });

  const handleReplyUser: SubmitHandler<IFormValues> = async values => {
    try {
      await api.post('/feedbacks/reply-user', {
        userId: rating?.userId,
        ...values,
      });

      toast.success('Resposta enviada com sucesso');

      onClose();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: 'Erro ao responder avaliação do usuário',
      });

      toast.error(message);
    }
  };

  useEffect(() => {
    form.reset();
  }, [isOpen]);

  if (!rating?.user) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <Form {...form}>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit(handleReplyUser)}
          >
            <DialogHeader>
              <DialogTitle>Responder avaliação</DialogTitle>
              <DialogDescription>
                Forneça um feedback para a avaliação deste usuário sobre nosso
                painel
              </DialogDescription>
            </DialogHeader>

            <div className="border-border rounded-lg border p-4">
              <p className="mb-4 text-xs">
                {new Date(rating.createdAt).toLocaleDateString('pt-br')}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {rating.user.image ? (
                    <Image
                      className="border-border h-10 w-10 rounded-full border"
                      src={rating.user.image}
                      width={80}
                      height={80}
                      alt={`${rating.user.firstName} ${rating.user.lastName}`}
                      unoptimized
                    />
                  ) : (
                    <div className="border-border bg-muted text-secondary-foreground flex h-10 w-10 items-center justify-center rounded-full border text-xl">
                      <User />
                    </div>
                  )}

                  <p className="text-secondary-foreground text-sm font-bold">{`${rating.user.firstName} ${rating.user.lastName}`}</p>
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

              {rating.description && (
                <>
                  <hr className="bg-border mt-2 mb-4 h-px border-0" />

                  <p className="text-sm">{rating.description}</p>
                </>
              )}
            </div>

            <FormTextarea
              form={form}
              name="description"
              label="Descrição"
              maxLength={255}
              placeholder="Descreva seu feedback para o usuário"
            />

            <DialogFooter>
              <Button
                className="w-full"
                isLoading={form.formState.isSubmitting}
                type="submit"
              >
                Enviar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
