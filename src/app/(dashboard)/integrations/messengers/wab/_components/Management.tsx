'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { FormInputOTP } from '@/components/ui/form-input-otp';
import { Separator } from '@/components/ui/separator';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { IFeatureType, IMessenger } from '@/hooks/useMessengers';
import { messengersApi } from '@/lib/messengersApi';

import { WabEmbeddedSignUpButton } from './EmbeddedSignUpButton';

type IEmbeddedSignUpResponse = IFbLoginResponse & {
  wabaId: string;
  phoneNumberId: string;
};

type IProps = {
  messenger: IMessenger;
  onUpdate: () => void;
};

type IFormValues = z.output<typeof formSchemaValidation>;

const formSchemaValidation = z.object({
  pin: z
    .string()
    .min(1, 'O PIN é obrigatório')
    .max(6, 'Insira no máximo 6 caracteres'),
});

export function WabManagement({ messenger, onUpdate }: IProps) {
  const t = useTranslations('WhatsAppBusinessDetailsPage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const [isLoading, setIsLoading] = useState(false);
  const [fbLoginResponse, setFbLoginResponse] =
    useState<IEmbeddedSignUpResponse>();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const form = useForm<IFormValues>({
    resolver: zodResolver(formSchemaValidation),
    defaultValues: {
      pin: '',
    },
  });

  useEffect(() => {
    form.reset();
  }, [modalIsOpen]);

  const handleRegisterNumber: SubmitHandler<IFormValues> = async values => {
    try {
      setIsLoading(true);

      await messengersApi.post(
        `/wab/${messenger.id}/register-phone-number`,
        values,
      );

      toast.success('Número registrado com sucesso');

      onUpdate();

      setModalIsOpen(false);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data.code,
        defaultErrorMessage: 'Erro ao registrar número',
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  async function handleFinishEmbeddedSignUp(response: IEmbeddedSignUpResponse) {
    try {
      setIsLoading(true);

      setFbLoginResponse(response);

      await messengersApi.post(
        `/wab/${messenger.id}/reregister-embedded-signup`,
        {
          code: response.authResponse.code,
        },
      );

      toast.success('Integração finalizada com sucesso');

      onUpdate();
    } catch (err) {
      const message = apiErrorHandler({
        errorCode: err.response?.data.code,
        defaultErrorMessage: t('update-integration-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSyncTemplates() {
    try {
      setIsLoading(true);

      await messengersApi.post(`/wab/${messenger.id}/sync-templates`);

      toast.success('Templates sincronizados com sucesso');

      onUpdate();
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data.code,
        defaultErrorMessage: 'Erro ao sincronizar templates',
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSyncFlows() {
    try {
      setIsLoading(true);

      await messengersApi.post(`/wab/${messenger.id}/sync-flows`);

      toast.success('Flows sincronizados com sucesso');
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data.code,
        defaultErrorMessage: 'Erro ao sincronizar flows',
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  const features = messenger.features.find(
    feature =>
      feature.name === IFeatureType.AllowMarketingMessagesLiteAPI.toString(),
  )
    ? ['marketing_messages_lite', 'whatsapp_embedded_signup']
    : ['whatsapp_embedded_signup'];

  return (
    <Card>
      <h1 className="text-secondary-foreground text-2xl font-medium">
        Gerenciamento
      </h1>

      <Separator className="my-2" />

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Registrar número</p>

          <p className="text-muted-foreground max-w-xl text-sm">
            Após o cliente finalizar o fluxo de cadastro incorporado e o número
            não tiver sido registrado, basta clicar nesse botão.
          </p>
        </div>

        <Button
          type="button"
          className="max-w-fit"
          isLoading={isLoading}
          onClick={() => setModalIsOpen(true)}
          disabled={
            !messenger.wab ||
            ['PENDING', 'UNVERIFIED'].includes(messenger.wab.phoneNumberStatus)
          }
        >
          Registrar
        </Button>
      </div>

      <Separator className="my-2" />

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Sincronizar templates</p>

          <p className="text-muted-foreground max-w-xl text-sm">
            Se você criou um template recentemente na Meta, mas o template não
            foi atualizado em nossa base de dados, basta sincronizar que deve
            resolver o problema
          </p>
        </div>

        <Button
          type="button"
          className="max-w-fit"
          isLoading={isLoading}
          onClick={handleSyncTemplates}
          disabled={!messenger.wab}
        >
          Sincronizar
        </Button>
      </div>

      <Separator className="my-2" />

      <div className="flex items-center justify-between">
        <div>
          <strong className="font-medium">Sincronizar flows</strong>
          <p className="text-muted-foreground max-w-xl text-sm">
            Se você criou um flow recentemente na Meta, mas ainda não foi
            atualizado em nossa base de dados, basta sincronizar que deve
            resolver o problema
          </p>
        </div>

        <Button
          type="button"
          className="max-w-fit"
          isLoading={isLoading}
          onClick={handleSyncFlows}
          disabled={!messenger.wab}
        >
          Sincronizar
        </Button>
      </div>

      <Separator className="my-2" />

      <div className="flex items-center justify-between">
        <div>
          <strong className="font-medium">
            Refazer o cadastro incorporado
          </strong>
          <p className="text-muted-foreground max-w-xl text-sm">
            Refazer o cadastro incorporado é utíl quando precisarmos de um novo
            token com novas permissões, após atualizarmos nosso aplicativo com
            novas funcionalidades
          </p>
        </div>

        {fbLoginResponse ? (
          <Button
            type="button"
            onClick={() => handleFinishEmbeddedSignUp(fbLoginResponse)}
            isLoading={isLoading}
          >
            Tentar novamente
          </Button>
        ) : (
          <WabEmbeddedSignUpButton
            onError={() => toast.error(t('embedded-signup-error'))}
            onSignUp={handleFinishEmbeddedSignUp}
            features={features}
          />
        )}
      </div>

      <AlertDialog open={modalIsOpen} onOpenChange={setModalIsOpen}>
        <AlertDialogContent>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(handleRegisterNumber)}
            >
              <AlertDialogHeader>
                <AlertDialogTitle>Registrar número</AlertDialogTitle>
                <AlertDialogDescription>
                  Insira o PIN para prosseguir com o registro do seu número
                </AlertDialogDescription>
              </AlertDialogHeader>

              <div className="flex w-full flex-col items-center text-center">
                <FormInputOTP
                  form={form}
                  name="pin"
                  label="PIN"
                  placeholder="Digite um PIN"
                />
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <Button isLoading={form.formState.isSubmitting} type="submit">
                  Confirmar
                </Button>
              </AlertDialogFooter>
            </form>
          </Form>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
