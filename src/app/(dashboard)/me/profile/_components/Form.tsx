import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Loading } from '@/components/Loading';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';

type IFormValues = {
  firstName: string;
  lastName: string;
  email: string;
};

export function UpdateProfileForm() {
  const t = useTranslations('MyProfilePage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formSchemaValidation = z.object({
    firstName: z.string().min(1, t('first-name-required')),
    lastName: z.string().min(1, t('last-name-required')),
    email: z.string().email(t('invalid-email')).min(1, t('email-required')),
  });

  const { user, updateUser } = useAuth();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: user,
  });

  const handleUpdateProfile: SubmitHandler<IFormValues> = async values => {
    try {
      if (!user) {
        toast.error(t('update-user-error'));

        return;
      }

      await api.put('/users/me', values);

      updateUser({ ...user, ...values });

      toast.success(t('update-success'));

      form.reset({ ...user, ...values });
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('update-data-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  if (!user) {
    return <Loading />;
  }

  return (
    <div>
      <h3 className="text-secondary-foreground font-medium">{t('profile')}</h3>

      <hr className="mb-4" />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleUpdateProfile)}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              form={form}
              name="firstName"
              label={t('first-name')}
              placeholder={t('enter-first-name')}
            />

            <FormInput
              form={form}
              name="lastName"
              label={t('last-name')}
              placeholder={t('enter-last-name')}
            />

            <FormInput
              form={form}
              name="email"
              label={t('email')}
              placeholder={t('enter-email')}
            />
          </div>

          <Button
            type="submit"
            className="ml-auto block"
            isLoading={form.formState.isSubmitting}
            disabled={!form.formState.isDirty}
          >
            {t('save')}
          </Button>
        </form>
      </Form>
    </div>
  );
}
