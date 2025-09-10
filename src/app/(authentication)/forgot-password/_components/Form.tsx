'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { AuthForm } from '@/app/(authentication)/_components/auth-form';
import { CustomLink } from '@/components/CustomLink';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { api } from '@/lib/api';

type IFormValues = {
  email: string;
};

export function ForgotPasswordForm() {
  const t = useTranslations('ForgotPasswordPage');

  const formSchemaValidation = z.object({
    email: z
      .string()
      .min(1, t('required-email-validation'))
      .email(t('invalid-email-validation')),
  });

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      email: '',
    },
  });

  const handleResetPassword: SubmitHandler<IFormValues> = values => {
    const request = api.post('/users/reset-password', values);

    toast.promise(request, {
      loading: t('sending-email-message'),
      success: t('send-email-success-message'),
      error: t('send-email-error-message'),
    });
  };

  return (
    <Form {...form}>
      <AuthForm onSubmit={form.handleSubmit(handleResetPassword)}>
        <FormInput
          form={form}
          name="email"
          label={t('email-input-label')}
          placeholder={t('email-input-placeholder')}
        />

        <Button isLoading={form.formState.isSubmitting} type="submit">
          {t('send-email-button')}
        </Button>

        <div className="mx-auto w-fit">
          <CustomLink href="/login">{t('back-to-login-link')}</CustomLink>
        </div>
      </AuthForm>
    </Form>
  );
}
