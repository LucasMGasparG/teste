'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import Turnstile from 'react-turnstile';
import { toast } from 'sonner';
import { z } from 'zod';

import { AuthForm } from '@/app/(authentication)/_components/auth-form';
import { Loading } from '@/components/Loading';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { FormInputOTP } from '@/components/ui/form-input-otp';
import { envs } from '@/envs';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';

import { AuthPageTemplate } from '../../_components/auth-page-template';

type IFormValues = {
  oneTimePassword: string;
};

export function TwoFactorAuthenticatorForm() {
  const t = useTranslations('2FAPage');
  const tApiErrorHandler = useTranslations('ApiErrorHandlerFile');
  const router = useRouter();
  const [turnstileToken, setTurnstileToken] = useState<string>();
  const [invalidTurnstileToken, setInvalidTurnstileToken] = useState(false);

  const formSchemaValidation = z.object({
    oneTimePassword: z.string().min(6, t('code-required-validation')),
  });
  const { validate2FACode, loginData } = useAuth();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      oneTimePassword: '',
    },
  });

  const handleValidate2FACode: SubmitHandler<IFormValues> = async values => {
    try {
      await validate2FACode({ ...values, turnstileToken });

      toast.success(t('validate-code-success-message'));
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('validate-code-error-message'),
        t: tApiErrorHandler,
      });

      toast.error(message);

      if (error.response?.data.code === 'TURNSTILE_TOKEN_INVALID') {
        setInvalidTurnstileToken(true);
      }
    }
  };

  useEffect(() => {
    if (!loginData) {
      router.push('/login');
    }
  }, [loginData]);

  if (!loginData) {
    return <Loading />;
  }

  return (
    <AuthPageTemplate
      formTitle={t('form-title')}
      formDescription={t('form-description')}
    >
      <Form {...form}>
        <AuthForm
          className="text-center"
          onSubmit={form.handleSubmit(handleValidate2FACode)}
        >
          <div className="flex flex-col items-center">
            <FormInputOTP
              form={form}
              name="oneTimePassword"
              label={t('code-input-label')}
              placeholder={t('code-input-placeholder')}
            />
          </div>

          {invalidTurnstileToken && (
            <Turnstile
              id="turnstile"
              size="flexible"
              sitekey={envs.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              onVerify={setTurnstileToken}
            />
          )}

          <Button
            className="w-full"
            type="submit"
            isLoading={form.formState.isSubmitting}
          >
            {t('validate-button')}
          </Button>
        </AuthForm>
      </Form>
    </AuthPageTemplate>
  );
}
