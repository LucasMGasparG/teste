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
import { FormSelect } from '@/components/ui/form-select';
import { FormSwitch } from '@/components/ui/form-switch';
import { supportedCountries } from '@/constants/supportedCountries';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { getUserIp } from '@/lib/getUserIp';

type IFormValues = {
  email: string;
  companyName: string;
  country: string;
  password: string;
  passwordConfirmation: string;
  acceptTerms: boolean;
};

export function RegisterForm() {
  const tApiErrorHandler = useTranslations('ApiErrorHandlerFile');
  const t = useTranslations('RegisterPage');

  const formSchemaValidation = z
    .object({
      companyName: z.string().min(1, t('company-name-required-validation')),
      email: z
        .string()
        .min(1, t('email-required-validation'))
        .email(t('invalid-email-validation')),
      country: z.string().min(1, t('country-required-validation')),
      password: z
        .string()
        .min(1, t('password-required-validation'))
        .regex(
          /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[$*&@#!^_.-])[0-9a-zA-Z$*&@#!^_.-].{8,}$/,
          t('invalid-password-required-validation'),
        ),
      passwordConfirmation: z
        .string()
        .min(1, t('password-confirmation-required-validation')),
      acceptTerms: z.coerce.boolean().refine(value => value === true, {
        message: t('accept-terms-required-validation'),
      }),
    })
    .refine(schema => schema.password === schema.passwordConfirmation, {
      message: t('passwords-match-validation'),
      path: ['passwordConfirmation'],
    });

  const { signUp } = useAuth();

  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      companyName: '',
      country: '',
      email: '',
      password: '',
      passwordConfirmation: '',
      acceptTerms: false,
    },
  });

  const handleSignUp: SubmitHandler<IFormValues> = async values => {
    try {
      const ipAddress = await getUserIp();

      await signUp({ ...values, ipAddress });

      toast.success(t('register-success-message'));
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('register-error-message'),
        t: tApiErrorHandler,
      });

      toast.error(message);
    }
  };

  return (
    <Form {...form}>
      <AuthForm onSubmit={form.handleSubmit(handleSignUp)}>
        <FormInput
          form={form}
          name="companyName"
          label={t('company-name-input-label')}
          placeholder={t('company-name-input-placeholder')}
        />

        <FormSelect
          form={form}
          name="country"
          options={supportedCountries.map(country => ({
            label: country.title,
            value: country.code,
          }))}
          placeholder={t('country-input-placeholder')}
          label={t('country-input-label')}
        />

        <FormInput
          form={form}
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

        <FormInput
          form={form}
          name="passwordConfirmation"
          type="password"
          label={t('password-confirmation-input-label')}
          placeholder={t('password-confirmation-input-placeholder')}
        />

        <FormSwitch
          form={form}
          name="acceptTerms"
          label={t('accept-terms-input-label')}
        />

        <Button
          isLoading={form.formState.isSubmitting}
          className="w-full"
          type="submit"
        >
          {t('register-button')}
        </Button>

        <div className="flex justify-between">
          <CustomLink href="https://chat2desk.com.br/termos">
            {t('accept-terms-input-label-link')}
          </CustomLink>

          <CustomLink href="/login">
            {t('already-have-account-link')}
          </CustomLink>
        </div>
      </AuthForm>
    </Form>
  );
}
