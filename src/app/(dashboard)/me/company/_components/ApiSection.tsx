'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { CopyButton } from '@/components/CopyButton';
import { Loading } from '@/components/Loading';
import { AlertDestructive } from '@/components/ui/alert-destructive';
import { AlertSuccess } from '@/components/ui/alert-success';
import { AlertWarning } from '@/components/ui/alert-warning';
import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/ui/form-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';

type IApiInfo = {
  channels: number;
  api_calls: {
    used_this_month: number;
    left_free_requests: number;
    left_paid_requests: number;
  };
};

type IFormValues = {
  password: string;
};

export function CompanyApiSection() {
  const t = useTranslations('MyCompanyPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const formValidationSchema = z.object({
    password: z.string().min(1, t('password-required')),
  });

  const { user, updateUser } = useAuth();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [apiInfo, setApiInfo] = useState<IApiInfo>();
  const [errorCode, setErrorCode] = useState();
  const [seeApiToken, setSeeApiToken] = useState(false);
  const [newToken, setNewToken] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm<IFormValues>({
    resolver: zodResolver(formValidationSchema),
    defaultValues: {
      password: '',
    },
  });

  const canSeeApiToken =
    user?.permissions.some(
      permission => permission.permission.action === 'company_manage',
    ) || user?.isOwner;

  function handleToggleSeeApiToken() {
    if (!canSeeApiToken) {
      toast.error(t('permission-error'));

      return;
    }

    setSeeApiToken(currentValue => !currentValue);
  }

  const generateNewTokenPermissions = [
    'company_manage',
    'company_generate_new_token',
  ];

  const canGenerateNewToken =
    generateNewTokenPermissions.every(action =>
      user?.permissions.find(
        permission => permission.permission.action === action,
      ),
    ) || user?.isOwner;

  function handleOpenModalToGenerateToken() {
    if (!canGenerateNewToken) {
      toast.error(t('permission-error'));

      return;
    }

    setModalIsOpen(true);
  }

  const handleGenerateNewToken: SubmitHandler<IFormValues> = async values => {
    try {
      const response = await api.post('/companies/generate-new-token', values);

      const { company, ...updatedUser } = response.data;

      setNewToken(company.token);

      updateUser({ ...updatedUser, company });

      toast.success(t('token-generated-success'));
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('token-generation-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    }
  };

  function handleCloseModal() {
    setModalIsOpen(false);
    setNewToken(undefined);
    form.reset();
  }

  async function requestApiInfoData() {
    try {
      setIsLoading(true);

      const response = await api.get('/companies/api-info');

      setApiInfo(response.data);

      setErrorCode(undefined);
    } catch (error) {
      setErrorCode(error.response?.data?.code ?? 'INTERNAL_SERVER_ERROR');

      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('api-info-fetch-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void requestApiInfoData();
  }, []);

  return (
    <>
      <Card className="mt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-secondary-foreground text-lg">
            {t('api-title')}
          </h1>

          <Button
            type="button"
            onClick={requestApiInfoData}
            isLoading={isLoading}
          >
            {t('refresh-data')}
          </Button>
        </div>

        <hr className="border-border" />

        {errorCode && (
          <AlertDestructive title={t('error-title')}>
            {t('api-info-fetch-error-message')}
            {errorCode}
          </AlertDestructive>
        )}

        {!apiInfo && !errorCode && <Loading heightFull />}

        {apiInfo && !errorCode && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="usedApisCalls">
                  {t('used-api-calls-label')}
                </Label>

                <Input
                  id="usedApisCalls"
                  name="usedApisCalls"
                  value={apiInfo?.api_calls.used_this_month}
                  readOnly
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="usedFreeApisCalls">
                  {t('free-api-calls-remaining-label')}
                </Label>

                <Input
                  id="usedFreeApisCalls"
                  name="usedFreeApisCalls"
                  value={apiInfo?.api_calls.left_free_requests}
                  readOnly
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="usedPaidApisCalls">
                  {t('paid-api-calls-remaining-label')}
                </Label>

                <Input
                  id="usedPaidApisCalls"
                  name="usedPaidApisCalls"
                  value={apiInfo?.api_calls.left_paid_requests}
                  readOnly
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="totalChannels">
                  {t('channels-count-label')}
                </Label>

                <Input
                  id="totalChannels"
                  name="totalChannels"
                  value={apiInfo?.channels}
                  readOnly
                />
              </div>

              <div className="flex items-end gap-2">
                <div className="grid flex-1 gap-2">
                  <Label htmlFor="companyToken">{t('api-token-label')}</Label>

                  <Input
                    id="companyToken"
                    name="companyToken"
                    type={seeApiToken ? 'text' : 'password'}
                    value={user?.company.token}
                    readOnly
                  />
                </div>

                <div className="flex gap-2">
                  <ButtonIcon
                    aria-label={t('view-token-label')}
                    type="button"
                    onClick={handleToggleSeeApiToken}
                  >
                    {seeApiToken ? <Eye /> : <EyeOff />}
                  </ButtonIcon>

                  {canSeeApiToken && (
                    <CopyButton
                      toolTipLabel={t('copy-token-label')}
                      aria-label={t('copy-token-label')}
                      type="button"
                      text={user?.company.token ?? ''}
                    />
                  )}

                  <ButtonIcon
                    className="group relative"
                    aria-label={t('generate-new-token-label')}
                    type="button"
                    onClick={handleOpenModalToGenerateToken}
                  >
                    <RefreshCw />

                    <span className="bg-secondary before:border-t-secondary text-secondary-foreground invisible absolute bottom-[100%] left-1/2 -translate-x-1/2 rounded-lg px-4 py-1 text-xs whitespace-nowrap opacity-0 transition-all group-hover:visible group-hover:bottom-[130%] group-hover:opacity-100 before:absolute before:top-full before:left-1/2 before:-translate-x-1/2 before:border-8 before:border-x-transparent before:border-b-transparent">
                      {t('generate-new-token-tooltip')}
                    </span>
                  </ButtonIcon>
                </div>
              </div>
            </div>

            <AlertWarning title={t('warning-title')}>
              <p className="max-w-3xl">{t('token-generation-warning')}</p>
            </AlertWarning>
          </>
        )}
      </Card>

      <Dialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('generate-new-token-dialog-title')}</DialogTitle>
            <DialogDescription>
              {t('confirm-password-message')}
            </DialogDescription>
          </DialogHeader>

          {newToken ? (
            <>
              <AlertSuccess title={t('new-token-generated')}>
                <p className="mb-4">{t('new-token-success-message')}</p>

                <div className="grid grid-cols-[1fr_48px] gap-2">
                  <Input name="companyToken" value={newToken} readOnly />

                  <CopyButton
                    toolTipLabel={t('copy-token-label')}
                    aria-label={t('copy-token-label')}
                    type="button"
                    text={newToken}
                  />
                </div>
              </AlertSuccess>

              <Button type="button" className="mt-4" onClick={handleCloseModal}>
                {t('close-button')}
              </Button>
            </>
          ) : (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleGenerateNewToken)}
                className="space-y-4"
              >
                <FormInput
                  form={form}
                  name="password"
                  label={t('password-label')}
                  type="password"
                  placeholder={t('password-placeholder')}
                />

                <DialogFooter>
                  <Button
                    type="button"
                    className="w-fit"
                    variant="outline"
                    disabled={form.formState.isSubmitting}
                    onClick={handleCloseModal}
                  >
                    {t('cancel-button')}
                  </Button>

                  <Button
                    className="w-fit"
                    type="submit"
                    isLoading={form.formState.isSubmitting}
                  >
                    {t('confirm-button')}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
