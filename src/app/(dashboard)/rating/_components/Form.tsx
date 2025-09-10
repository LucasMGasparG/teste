'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormSwitch } from '@/components/ui/form-switch';
import { FormTextarea } from '@/components/ui/form-textarea';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { api } from '@/lib/api';

import { BaseForm } from '../../_components/base-form';

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  description: z
    .string()
    .transform(value => (value.trim().length === 0 ? undefined : value)),
  isAnonymous: z.coerce.boolean(),
});

export function RatingForm() {
  const t = useTranslations('RatingPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');
  const [rating, setRating] = useState(0);
  const [isBadRating, setIsBadRating] = useState(false);

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation as any),
    defaultValues: {
      description: '',
      isAnonymous: false,
    },
  });

  const handleRating: SubmitHandler<IFormValues> = async values => {
    try {
      if (rating < 1) {
        toast.error(t('rating-required-validation'));

        return;
      }

      if (rating < 4 && !values.description) {
        setIsBadRating(true);

        form.setError('description', {
          message: t('description-required-validation'),
        });

        return;
      }

      if (rating < 4 && values.description && values.description.length < 4) {
        setIsBadRating(true);

        form.setError('description', {
          message: t('description-min-required-validation'),
        });

        return;
      }

      setIsBadRating(false);

      await api.post('/feedbacks', { ...values, rating });

      toast.success(t('send-rating-success-message'));

      form.reset();
      setRating(0);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('send-rating-error-message'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  return (
    <div className="space-y-4">
      {isBadRating && (
        <AlertWarning title={t('alert-title')}>
          {t('alert-description')}
        </AlertWarning>
      )}

      <Form {...form}>
        <BaseForm onSubmit={form.handleSubmit(handleRating)}>
          <label
            htmlFor="rating"
            className="text-secondary-foreground block text-center text-2xl font-medium"
          >
            {t('form-title')}
          </label>

          <input
            name="rating"
            className="invisible absolute"
            type="range"
            id="rating"
            value={rating}
          />

          <div className="flex w-full justify-center gap-2">
            <button
              type="button"
              aria-label="1 estrela"
              data-selected={rating >= 1}
              className="text-4xl text-zinc-500 transition-all duration-300 hover:text-yellow-500 data-[selected=true]:text-yellow-500"
              onClick={() => setRating(1)}
            >
              <Star />
            </button>
            <button
              type="button"
              aria-label={`2 ${t('star')}`}
              data-selected={rating >= 2}
              className="text-4xl text-zinc-500 transition-all duration-300 hover:text-yellow-500 data-[selected=true]:text-yellow-500"
              onClick={() => setRating(2)}
            >
              <Star />
            </button>

            <button
              type="button"
              aria-label={`3 ${t('star')}`}
              data-selected={rating >= 3}
              className="text-4xl text-zinc-500 transition-all duration-300 hover:text-yellow-500 data-[selected=true]:text-yellow-500"
              onClick={() => setRating(3)}
            >
              <Star />
            </button>

            <button
              type="button"
              aria-label={`4 ${t('star')}`}
              data-selected={rating >= 4}
              className="text-4xl text-zinc-500 transition-all duration-300 hover:text-yellow-500 data-[selected=true]:text-yellow-500"
              onClick={() => setRating(4)}
            >
              <Star />
            </button>
            <button
              type="button"
              aria-label={`5 ${t('star')}`}
              data-selected={rating >= 5}
              className="text-4xl text-zinc-500 transition-all duration-300 hover:text-yellow-500 data-[selected=true]:text-yellow-500"
              onClick={() => setRating(5)}
            >
              <Star />
            </button>
          </div>

          <FormTextarea
            form={form}
            name="description"
            label={t('description-input-label')}
            placeholder={t('description-input-placeholder')}
            maxLength={255}
          />

          <FormSwitch
            form={form}
            name="isAnonymous"
            label={t('is-anonymous-input-label')}
          />

          <Button
            className="w-full"
            isLoading={form.formState.isSubmitting}
            type="submit"
          >
            {t('send-rating-submit')}
          </Button>
        </BaseForm>
      </Form>
    </div>
  );
}
