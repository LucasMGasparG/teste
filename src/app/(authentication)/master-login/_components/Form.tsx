'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import Turnstile from 'react-turnstile';
import { toast } from 'sonner';
import { z } from 'zod';

import { CustomLink } from '@/components/CustomLink';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { envs } from '@/envs';
import { useAuth } from '@/hooks/useAuth';

import { AuthForm } from '../../_components/auth-form';

type IFormValues = {
  clientEmail: string;
  masterPassword: string;
  email: string;
  password: string;
};

export function MasterLoginForm() {
  const t = useTranslations('MasterLoginPage');

  const [turnstileToken, setTurnstileToken] = useState<string>();

  const formSchemaValidation = z.object({
    clientEmail: z
      .string()
      .min(1, t('required-client-email-validation'))
      .email(t('invalid-email-validation')),
    masterPassword: z.string().min(1, t('required-master-password-validation')),
    email: z
      .string()
      .min(1, t('required-email-validation'))
      .email(t('invalid-email-validation')),
    password: z.string().min(1, t('required-password-validation')),
  });

  const { masterSignIn } = useAuth();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      email: '',
      clientEmail: '',
      password: '',
      masterPassword: '',
    },
  });

  const handleMasterSignIn: SubmitHandler<IFormValues> = async values => {
    try {
      if (!turnstileToken) {
        toast.error(t('captcha-required'));

        return;
      }

      await masterSignIn({ ...values, turnstileToken });

      toast.success(t('sign-in-success-message'));
    } catch {
      toast.error(t('sign-in-error-message'));
    }
  };

  return (
    <Form {...form}>
      <AuthForm onSubmit={form.handleSubmit(handleMasterSignIn)}>
        <FormInput
          form={form}
          type="email"
          name="clientEmail"
          label={t('client-email-input-label')}
          placeholder={t('client-email-input-placeholder')}
        />

        <FormInput
          form={form}
          name="masterPassword"
          type="password"
          label={t('master-password-input-label')}
          placeholder={t('master-password-input-placeholder')}
        />

        <FormInput
          form={form}
          type="email"
          name="email"
          label={t('email-input-label')}
          placeholder={t('email-input-placeholder')}
        />

        <FormInput
          form={form}
          name="password"
          type="password"
          label={t('password-input-label')}
          placeholder={t('password-input-placeholder')}
        />

        <Turnstile
          size="flexible"
          sitekey={envs.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onVerify={setTurnstileToken}
        />

        <Button isLoading={form.formState.isSubmitting} type="submit">
          {t('sign-in-button')}
        </Button>

        <div className="mx-auto w-fit">
          <CustomLink href="/login">{t('back-to-login-link')}</CustomLink>
        </div>
      </AuthForm>
    </Form>
  );
}
