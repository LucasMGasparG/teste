'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import Turnstile from 'react-turnstile';
import { toast } from 'sonner';
import { z } from 'zod';

import { AuthForm } from '@/app/(authentication)/_components/auth-form';
import { CustomLink } from '@/components/CustomLink';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { FormSwitch } from '@/components/ui/form-switch';
import { envs } from '@/envs';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';

type IFormValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export function LoginForm() {
  const t = useTranslations('LoginPage');
  const tApiErrorHandler = useTranslations('ApiErrorHandlerFile');
  const [turnstileToken, setTurnstileToken] = useState<string>();

  const { signIn } = useAuth();

  const formSchemaValidation = z.object({
    email: z
      .string()
      .nonempty(t('required-email-validation'))
      .email(t('invalid-email-validation')),
    password: z.string().nonempty(t('required-password-validation')),
    rememberMe: z.coerce.boolean(),
  });

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const handleSignIn: SubmitHandler<IFormValues> = async values => {
    try {
      if (!turnstileToken) {
        toast.error(t('captcha-required'));

        return;
      }

      await signIn({ ...values, turnstileToken });

      toast.success(t('sign-in-success-message'));
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('sign-in-error-message'),
        t: tApiErrorHandler,
      });

      toast.error(message);
    }
  };

  return (
    <Form {...form}>
      <AuthForm onSubmit={form.handleSubmit(handleSignIn)}>
        <FormInput
          form={form}
          label={t('email-input-label')}
          type="email"
          name="email"
          placeholder={t('email-input-placeholder')}
        />

        <FormInput
          form={form}
          label={t('password-input-label')}
          type="password"
          name="password"
          placeholder={t('password-input-placeholder')}
        />

        <div className="flex w-full items-center justify-between">
          <FormSwitch
            form={form}
            label={t('remember-me-input-label')}
            name="rememberMe"
          />

          <CustomLink href="/forgot-password">
            {t('forget-your-password-link')}
          </CustomLink>
        </div>

        <Turnstile
          size="flexible"
          sitekey={envs.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onVerify={setTurnstileToken}
        />

        <Button
          className="w-full"
          isLoading={form.formState.isSubmitting}
          type="submit"
        >
          {t('sign-in-button')}
        </Button>

        <div className="mx-auto w-fit">
          <CustomLink
            target="_blank"
            href="https://api.whatsapp.com/send?phone=551152420707&text=Olá%2C%20tenho%20interesse%20em%20criar%20uma%20conta"
          >
            {t('dont-have-account-link')}
          </CustomLink>
        </div>
      </AuthForm>
    </Form>
  );
}
